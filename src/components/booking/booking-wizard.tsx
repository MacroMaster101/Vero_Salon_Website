'use client';
import { useCallback, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from 'react';
import type { Service, ServiceCategoryRow, Stylist } from '@/lib/supabase/types';
import { getAvailability, getMonthHolidays, createBooking, type CreateResult } from '@/app/book/actions';
import { StepService, type ServiceView } from './step-service';
import type { OffTime } from './off-time';
import { StepWhen } from './step-when';
import { StepDetails, type StepDetailsHandle } from './step-details';
import type { BookingPrefill, BookingSalon } from './booking-provider';
import { SummaryAside, VisitNote } from './summary-aside';
import { Confirmation } from './confirmation';
import { SalonStreet } from './salon-street';
import { PanelPicture, SalonCorner, StepPeople } from './salon-corner';
import { BookingBar } from './booking-bar';
import { BookingHelp } from './booking-help';
import { GuestRecentBookings } from './guest-recent';
import { Icon } from '@/components/ui/icon';
import { saveGuestBooking } from '@/lib/guest-bookings';
import { readDraft, saveDraft } from '@/lib/booking-draft';
import { bookableDays, dayLabel, timeLabel, timeRange } from '@/lib/booking-days';
import { nightLabel } from '@/lib/visit-time';
import { durationLabel } from '@/lib/i18n/duration';
import { t } from '@/lib/i18n/translations';

const STEP_ICONS = ['snip', 'calendar', 'user'] as const;
const STEPS = ['Services', 'Day and time', 'Your details'];
const TITLES = ['What would you like done?', 'When suits you?', 'Almost there'];
const NEEDS = ['Pick at least one service to continue.', 'Pick a time to continue.', 'Fill in your details to continue.'];
const TIME = 1, DETAILS = 2, DONE = 3;
const PATHS = ['/book', '/book?step=time', '/book?step=details']; // so Back goes back one step
const RECHECK_MS = 30_000; // how often to ask again whether the times are still free
const AUTO_DAYS = 5; // how many days to try for the first one with a free time

/** One lookup of a day's times; `key` says which question it answers. */
type Lookup = { key: string; day: string; slots: string[]; taken?: string[]; short?: string[]; off?: OffTime; failed: boolean };

export function BookingWizard({ services, categories, stylists, salon, prefill, account, signIn, initialServiceIds = [], initialStylistId, maxMinutes = 0, resume = false, locale = 'en' }: {
  services: Service[];
  categories: ServiceCategoryRow[];
  stylists: Stylist[];
  salon?: BookingSalon;
  /** Signed-in customer's details, to fill the last step in. */
  prefill?: BookingPrefill | null;
  /** The account menu or sign-in link for the bar at the top. */
  account?: ReactNode;
  /** Where a guest can sign in and come back; unset when signed in or while customer sign-in is off. */
  signIn?: string;
  /** Services already picked on the page the booking was opened from: those skip the first step. */
  initialServiceIds?: string[];
  initialStylistId?: string;
  /** the longest visit that fits one opening session; 0 = not known */
  maxMinutes?: number;
  /** pick up what was chosen in this tab before a refresh */
  resume?: boolean;
  locale?: string;
}) {
  const days = useMemo(() => bookableDays(), []);
  const [start] = useState(() => {
    const draft = resume && initialServiceIds.length === 0 ? readDraft() : null;
    const ids = (draft?.serviceIds ?? initialServiceIds).filter((id) => services.some((s) => s.id === id));
    // a day and time chosen for one stylist are not kept for another
    const past = (draft?.day && !days.includes(draft.day)) || (!!initialStylistId && draft?.stylistId !== initialStylistId);
    const long = maxMinutes > 0 && services.reduce((n, s) => n + (ids.includes(s.id) ? s.duration_min : 0), 0) > maxMinutes;
    return {
      step: ids.length === 0 || long ? 0 : !draft ? TIME : Math.min(draft.step, draft.time && !past ? DETAILS : TIME),
      ids, stylistId: stylists.find((s) => s.id === (initialStylistId ?? draft?.stylistId))?.id ?? null,
      day: past ? null : draft?.day ?? null, time: past ? null : draft?.time ?? null,
    };
  });
  const [step, setStep] = useState(start.step);
  const [serviceIds, setServiceIds] = useState(start.ids);
  const [cleared, setCleared] = useState<string[]>([]); // what "Clear all" took away, for Undo
  const [view, setView] = useState<ServiceView>(); // filter, sorting and place in the list, for coming back
  const [stylistId, setStylistId] = useState(start.stylistId);
  const [pickedDay, setPickedDay] = useState(start.day); // null = the first day with a free time
  const [pickedTime, setPickedTime] = useState(start.time);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [detailsValid, setDetailsValid] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Extract<CreateResult, { ok: true }> | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [submitting, startSubmit] = useTransition();
  const detailsRef = useRef<StepDetailsHandle>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const chosen = useMemo(() => serviceIds.map((id) => services.find((s) => s.id === id)).filter((s): s is Service => !!s), [services, serviceIds]);
  const minutes = chosen.reduce((n, s) => n + s.duration_min, 0);
  // no day is long enough: say so while they choose, not as "no free times" on every day
  const tooLong = maxMinutes > 0 && minutes > maxMinutes
    ? t('One visit can be up to {time}. Remove a service to continue, or book a second visit.', locale).replace('{time}', durationLabel(maxMinutes, locale)) : null;

  // ── Open times: looked up again whenever the services, stylist or day change ──
  const key = [[...serviceIds].sort().join(), stylistId ?? 'any', pickedDay ?? 'first', attempt].join('|');
  const wanted = step >= TIME && step < DONE && serviceIds.length > 0;
  useEffect(() => {
    if (!wanted) return;
    let stale = false;
    (async () => {
      let day = pickedDay ?? days[0]!;
      try {
        for (let tries = 1; ; tries++) {
          const { slots, taken, short, off } = await getAvailability({ serviceIds, stylistId, date: day });
          if (stale) return;
          if (slots.length > 0 || pickedDay || tries === AUTO_DAYS) { setLookup({ key, day, slots, taken, short, off, failed: false }); return; }
          day = days[tries]!;
        }
      } catch {
        if (!stale) setLookup({ key, day, slots: [], failed: true });
      }
    })();
    return () => { stale = true; };
    // `key` stands for everything the lookup depends on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, wanted]);
  const times = lookup?.key === key ? lookup : null;
  const day = pickedDay ?? times?.day ?? null;
  // a time only counts while it is still one of the free ones
  const time = pickedTime && times?.slots.includes(pickedTime) ? pickedTime : null;

  // Other people book meanwhile: ask again now and then, and when they come back to
  // this tab. If their own time went, say so and return to the times.
  const recheck = useRef(async () => {});
  const now = useRef({ key, time, submitting });
  useEffect(() => {
    now.current = { key, time, submitting };
    recheck.current = async () => {
      if (!wanted || !times || times.failed || submitting || document.hidden) return;
      const res = await getAvailability({ serviceIds, stylistId, date: times.day }).catch(() => null);
      if (!res || now.current.key !== key || now.current.submitting) return;
      const mine = now.current.time;
      setLookup({ key, day: times.day, slots: res.slots, taken: res.taken, short: res.short, off: res.off, failed: false });
      if (!mine || res.slots.includes(mine)) return;
      setPickedDay(times.day);
      setPickedTime(null);
      if (step > TIME) show(TIME);
      setMessage(t(res.taken?.includes(mine) || res.short?.includes(mine) ? 'Someone just booked {time}. Pick another time.' : '{time} is no longer free. Pick another time.', locale).replace('{time}', timeLabel(mine, locale)));
    };
  });
  useEffect(() => {
    const ask = () => void recheck.current();
    const id = window.setInterval(ask, RECHECK_MS);
    document.addEventListener('visibilitychange', ask);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', ask); };
  }, []);

  // Closed days in the months ahead
  useEffect(() => {
    let stale = false;
    for (const month of new Set(days.map((d) => d.slice(0, 7)))) {
      getMonthHolidays(Number(month.slice(0, 4)), Number(month.slice(5)) - 1)
        .then((map) => { if (!stale) setHolidays((prev) => ({ ...prev, ...map })); })
        .catch(() => {}); // the server refuses closed days anyway
    }
    return () => { stale = true; };
  }, [days]);

  // A new step starts at its top, and screen readers hear its title
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    scroller.current?.scrollTo?.(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const ready = [serviceIds.length > 0 && !tooLong, time !== null, detailsValid];
  const canOpen = (i: number) => ready.slice(0, i).every(Boolean);
  const go = (to: number) => { setMessage(null); show(to); };
  /** A click on a step: go there, or to the first thing still missing on the way, and say what it is. */
  function jump(to: number) {
    const missing = ready.slice(0, to).indexOf(false);
    if (missing < 0) return go(to);
    if (missing !== step) go(missing);
    if (missing > 0 || !tooLong) setMessage(t(NEEDS[missing]!, locale));
  }

  // ── The steps are entries in the browser's history, and the choices are kept in this tab ──
  const trail = useRef([start.step]); // the steps behind the Back button
  function show(to: number) {
    const at = trail.current.lastIndexOf(to);
    if (to > step) { trail.current.push(to); window.history.pushState(null, '', PATHS[to]); }
    else if (to < step && at >= 0) { const back = trail.current.length - 1 - at; trail.current.length = at + 1; window.history.go(-back); }
    else if (to < step) { trail.current = [to]; window.history.replaceState(null, '', PATHS[to]); }
    setStep(to);
  }
  useEffect(() => {
    // after Next.js has taken over the history; also drops ?services= and ?stylist=, which must not win over later choices
    const id = window.setTimeout(() => window.history.replaceState(null, '', PATHS[start.step]));
    return () => window.clearTimeout(id);
  }, [start]);
  const onBack = useRef(() => {});
  useEffect(() => {
    onBack.current = () => {
      if (window.location.pathname !== '/book') return;
      if (step === DONE) { restart(); return; } // booked: never back into the filled-in form
      const wanted = Math.max(0, PATHS.indexOf(window.location.pathname + window.location.search));
      const to = canOpen(wanted) ? wanted : ready.indexOf(false);
      const at = trail.current.lastIndexOf(wanted);
      if (at >= 0) trail.current.length = at + 1; else trail.current.push(wanted);
      if (to !== step) { setMessage(null); setStep(to); }
    };
  });
  useEffect(() => {
    const pop = () => onBack.current();
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  useEffect(() => {
    if (resume) saveDraft(step === DONE ? null : { step, serviceIds, stylistId, day: pickedDay ?? (pickedTime ? day : null), time: pickedTime });
  }, [resume, step, serviceIds, stylistId, pickedDay, pickedTime, day]);

  /** Once they have a time, other choices must not move them to another day unseen. */
  function holdDay() {
    setMessage(null);
    if (time) setPickedDay(day);
  }

  function toggleService(id: string) {
    holdDay();
    const next = serviceIds.includes(id) ? serviceIds.filter((x) => x !== id) : [...serviceIds, id];
    setServiceIds(next);
    setCleared([]);
    if (next.length === 0) show(0);
  }

  function clearAll() {
    setMessage(null);
    setCleared(serviceIds);
    setServiceIds([]);
    if (step > 0) show(0);
  }

  async function advance() {
    if (step === DETAILS) return submit();
    if (step === 0 && tooLong) return; // already said above the button
    if (!ready[step]) return setMessage(t(NEEDS[step]!, locale));
    go(step + 1);
  }

  /** Everything filled in: the line asking for it has done its job. */
  const onDetailsValid = useCallback((ok: boolean) => {
    setDetailsValid(ok);
    if (ok) setMessage((m) => (m === t(NEEDS[DETAILS]!, locale) ? null : m));
  }, [locale]);

  // the time is there, but not checked yet (after a refresh): the button waits for that
  const checking = step === DETAILS && !!pickedTime && !times;
  const offline = step === DETAILS && times?.failed ? t("We couldn't load the times. Check your internet.", locale) : null;

  async function submit() {
    if (checking) return;
    const values = await detailsRef.current?.validate(); // also marks every field that needs fixing
    if (!values) return setMessage(t(NEEDS[DETAILS]!, locale));
    if (times?.failed) { setMessage(null); setAttempt((n) => n + 1); return; }
    if (!day || !time) {
      go(TIME);
      setMessage(pickedTime ? t('{time} is no longer free. Pick another time.', locale).replace('{time}', timeLabel(pickedTime, locale)) : t(NEEDS[TIME]!, locale));
      return;
    }
    setCustomerName(values.name);
    setMessage(null);
    startSubmit(async () => {
      const res = await createBooking({ ...values, serviceIds, stylistId, date: day, time }).catch(() => null);
      if (!res) {
        // No answer: keep everything they filled in so they can send it again.
        setMessage(t("We couldn't reach the salon. Check your internet and try again, or call us.", locale));
        return;
      }
      if (res.ok) {
        // Guests get the booking saved in this browser; accounts have a real history.
        if (res.isGuest) {
          saveGuestBooking({
            reference: res.reference, serviceName: res.serviceName, stylistName: res.stylistName,
            whenLabel: `${nightLabel(dayLabel(day!, locale, { weekday: 'short', day: 'numeric', month: 'short' }), time!, locale)}, ${timeLabel(time!, locale)}`, status: 'confirmed', priceLkr: res.priceLkr, createdAt: new Date().toISOString(),
          });
        }
        // the ticket shows what was sent, whatever they pressed while it was on its way
        setResult(res);
        setServiceIds(serviceIds);
        setPickedDay(day);
        setPickedTime(time);
        setStep(DONE);
        return;
      }
      setMessage(t(res.message, locale));
      // The chosen time no longer works: back to a fresh list of times.
      if (res.error === 'slot_taken' || res.error === 'closed') {
        setPickedDay(day);
        setPickedTime(null);
        setAttempt((n) => n + 1);
        show(TIME);
      }
    });
  }

  function restart() {
    setServiceIds([]);
    setCleared([]);
    setView(undefined);
    setStylistId(null);
    setPickedDay(null);
    setPickedTime(null);
    setResult(null);
    setMessage(null);
    trail.current = [0];
    window.history.replaceState(null, '', PATHS[0]);
    setStep(0);
  }

  const phone = salon?.phone ?? '077 369 9620';
  if (step === DONE && result && pickedDay && pickedTime) {
    return <><BookingBar account={account} locale={locale} /><Confirmation result={result} services={services.filter((s) => serviceIds.includes(s.id))} date={pickedDay} time={pickedTime} salon={salon} customerName={customerName} onRestart={restart} locale={locale} /><BookingHelp phone={phone} locale={locale} /></>;
  }

  const stylist = stylistId ? stylists.find((s) => s.id === stylistId)?.name ?? null : t('Any stylist', locale);
  const when = day && time ? { day: nightLabel(dayLabel(day, locale, { weekday: 'long', day: 'numeric', month: 'long' }), time, locale), time: timeRange(time, minutes, locale) } : null;

  const leaf = day && <span className="vbk__date" aria-hidden="true"><small>{dayLabel(day, locale, { month: 'short' })}</small>{Number(day.slice(8))}</span>;
  return (
    <>
    <BookingBar account={account} locale={locale}>
      <div className="vbk__head">
        <ol className="vbk__steps">
          {STEPS.map((label, i) => (
            <li key={label} className={i < step ? 'is-done' : undefined} aria-current={i === step ? 'step' : undefined}>
              <button type="button" disabled={i === step} onClick={() => jump(i)}>
                <i aria-hidden="true">{i < step ? <Icon name="check" size={13} /> : <><em>{i + 1}</em><Icon name={STEP_ICONS[i]!} size={17} /></>}</i><span>{t(label, locale)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </BookingBar>
    <div className="vbk">
      <div className={`vbk__main${step === 0 ? ' is-pick' : step === TIME ? ' is-when' : step === DETAILS ? ' is-details' : ''}`} ref={scroller}>
        <div className="vbk__top">
          <div className="vbk__heading">
            {step > 0 && <button type="button" className="vbk__back" onClick={() => go(step - 1)} aria-label={t('Back', locale)} title={t('Back', locale)}><Icon name="chevron" size={20} /></button>}
            <h1 className="vbk__title" tabIndex={-1} ref={heading}>{t(TITLES[step] ?? '', locale)}</h1>
          </div>
          {step < DETAILS && <p className="vbk__where"><Icon name="pin" size={16} /><span>{t('Online booking is for Pasyala. In Kaleliya, just walk in.', locale)}</span><span className="is-short">{t('For Pasyala. In Kaleliya, just walk in.', locale)}</span></p>}
          <StepPeople step={step} />
        </div>
        {step === 0 && (
          <StepService services={services} categories={categories} selectedIds={serviceIds} onSelect={toggleService} view={view} onLeave={setView} locale={locale}>
            <GuestRecentBookings locale={locale} />
          </StepService>
        )}
        {step === TIME && (
          <StepWhen
            stylists={stylists} stylistId={stylistId} onStylist={(id) => { holdDay(); setStylistId(id); }}
            days={days} day={day} onDay={(d) => { setMessage(null); setPickedDay(d); }} holidays={holidays}
            slots={times?.slots ?? []} taken={times?.taken} short={times?.short} off={times?.off} loading={!times} failed={times?.failed} onRetry={() => setAttempt((n) => n + 1)}
            minutes={minutes} time={time} onTime={(s) => { setMessage(null); setPickedTime(s); }} locale={locale}
          />
        )}
        {/* stays mounted, so what they typed survives a trip back to the times */}
        <div hidden={step !== DETAILS}>
          {when && (
            <p className="vbk__recap">{leaf}<span><b>{when.day}</b>{when.time}</span><button type="button" onClick={() => go(TIME)}>{t('Change', locale)}</button></p>
          )}
          <StepDetails ref={detailsRef} prefill={prefill} signIn={signIn} onValidityChange={onDetailsValid} active={step === DETAILS} onSubmit={() => void advance()} locale={locale} />
        </div>
        {step > 0 && <SalonStreet />}
      </div>

      <div className="vbk__side">
      <SummaryAside step={step} services={chosen} stylist={stylist} when={when} message={tooLong ?? message ?? offline} onRemove={step < DETAILS ? toggleService : undefined}
        picture={<PanelPicture />} date={leaf} onClear={step < DETAILS ? clearAll : undefined} onUndo={cleared.length > 0 ? () => { setServiceIds(cleared); setCleared([]); } : undefined} locale={locale}>
        {/* always clickable, so a tap can say what is still missing */}
        <button type="button" className={`home-btn home-btn--primary vbk__next${ready[step] ? '' : ' is-waiting'}`} disabled={submitting || checking} onClick={() => void advance()}>
          {t(submitting ? 'Booking…' : checking ? 'Checking your time…' : step === DETAILS ? 'Confirm booking' : 'Continue', locale)}
        </button>
      </SummaryAside>
      <SalonCorner step={step} />
      <VisitNote locale={locale} />
      </div>
      <BookingHelp phone={phone} visit={{ services: chosen.map((s) => s.name), when: when && `${when.day}, ${when.time}` }} locale={locale} />
    </div>
    </>
  );
}
