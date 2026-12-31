'use client';
import { localDate, type DateParts } from '@/lib/i18n/local-date';
import { useEffect, useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';
import { usePathname } from 'next/navigation';
import { useBookingEnabled } from '@/components/booking/booking-provider';
import { BookLink } from '@/components/site/book-button';
import { Icon } from '@/components/ui/icon';
import { cancelMyBooking } from './booking-actions';
import { ChangeTime } from '@/components/account/change-time';
import { RateBooking } from '@/components/account/rate-booking';
import { durationLabel } from '@/lib/i18n/duration';
import { timeLabel } from '@/lib/booking-days';
import { nightLabel, visitDay, visitTime } from '@/lib/visit-time';
import { t } from '@/lib/i18n/translations';
import { useConfirm } from '@/components/ui/confirm-dialog';

export type AccountBooking = {
  id: string;
  reference: string;
  starts_at: string;
  status: string;
  service_id: string;
  service_ids: string[] | null;
  stylist_id: string | null;
  services: string[];
  stylist: string | null;
  minutes: number;
  rated: number | null;
};

const TZ = 'Asia/Colombo';
const part = (locale: string, iso: string, o: DateParts) =>
  localDate(iso, locale, { timeZone: TZ, ...o }, 'en-LK');
/** the day a visit belongs to (midnight: the evening before) and its time */
const dayPart = (locale: string, iso: string, o: DateParts) => nightLabel(part(locale, visitDay(iso).toISOString(), o), o.weekday ? visitTime(iso) : '', locale);
const dayAndTime = (locale: string, iso: string, o: DateParts) => `${dayPart(locale, iso, o)}, ${timeLabel(visitTime(iso), locale)}`;

const TAG_CLASS: Record<string, string> = {
  confirmed: 'tag--confirmed',
  completed: 'tag--completed',
  no_show: 'tag--no_show',
  cancelled: 'tag--cancelled',
};

// what an earlier visit says about itself ('confirmed' and gone by: nobody closed it yet)
const STATUS: Record<string, string> = { confirmed: 'Passed', completed: 'Completed', no_show: 'Missed', cancelled: 'Cancelled' };

export function BookingsList({ bookings, locale = 'en' }: { bookings: AccountBooking[]; locale?: string }) {
  const [items, setItems] = useState<AccountBooking[]>(bookings);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [movedId, setMovedId] = useState<string | null>(null);
  const from = useRef<{ box: Element | null; top: number; id: string }>(null); // where they pressed "Change the time"
  const [rateId, setRateId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, startBusy] = useTransition();
  const [now] = useState(() => Date.now());
  const [ask, dialog] = useConfirm();
  const onBooking = usePathname() === '/book';
  const canBook = useBookingEnabled() || onBooking; // the team books from their own pages

  function upcomingConfirmed(b: AccountBooking) {
    return b.status === 'confirmed' && new Date(b.starts_at).getTime() >= now;
  }

  function canReview(b: AccountBooking) {
    return b.status === 'completed' && b.stylist_id && !b.rated;
  }

  async function cancel(b: AccountBooking) {
    const confirmMsg = t('Cancel your visit on {when}? Your time goes to someone else.', locale)
      .replace('{when}', dayAndTime(locale, b.starts_at, { weekday: 'long', day: 'numeric', month: 'long' }));
    if (!(await ask({ message: confirmMsg, confirmLabel: 'Cancel booking', cancelLabel: 'Keep booking' }))) return;
    setError(null);
    startBusy(async () => {
      const res = await cancelMyBooking(b.id);
      if (res.ok) setItems((list) => list.map((x) => (x.id === b.id ? { ...x, status: 'cancelled' } : x)));
      else setError(t(res.message, locale));
    });
  }

  function changeTime(b: AccountBooking, button: HTMLElement) {
    const box = button.closest('.vacc__body');
    from.current = { box, top: box?.scrollTop ?? 0, id: b.id };
    setError(null);
    setMovedId(null);
    setRescheduleId(b.id);
  }
  /** "Keep my time": back to the button they pressed, as it was on the screen. */
  function keepTime() {
    flushSync(() => setRescheduleId(null));
    const { box, top, id } = from.current ?? {};
    if (box) box.scrollTop = top!;
    document.getElementById(`change-${id}`)?.focus({ preventScroll: true });
  }
  // a moved visit may have changed places in the list: show where it is now
  useEffect(() => { if (movedId) document.getElementById(`change-${movedId}`)?.closest('li')?.scrollIntoView({ block: 'center' }); }, [movedId]);

  if (items.length === 0) {
    return (
      <div className="vacc-none">
        <span><Icon name="calendar" size={34} /></span>
        <h3>{t('No bookings yet', locale)}</h3>
        <p>{t('Pick a service and a time, and your visit shows up here.', locale)}</p>
        {canBook && <BookLink className="vacc-btn vacc-btn--main">{t('Book a visit', locale)}</BookLink>}
      </div>
    );
  }

  const next = items.filter(upcomingConfirmed).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const past = items.filter((b) => !upcomingConfirmed(b));
  const card = (b: AccountBooking) => (
    <li key={b.id} className={`vacc-bk${upcomingConfirmed(b) ? ' is-next' : ''}`}>
      <time className="vacc-bk__day" dateTime={b.starts_at}><b>{dayPart(locale, b.starts_at, { day: 'numeric' })}</b>{dayPart(locale, b.starts_at, { month: 'short' })}</time>
      <div className="vacc-bk__what">
        <b>{b.services.map((s) => t(s, locale)).join(', ') || b.reference}</b>
        <span>{dayAndTime(locale, b.starts_at, { weekday: 'long' })} · {durationLabel(b.minutes, locale)}</span>
        <span>{b.stylist ? `${t('Stylist', locale)}: ${b.stylist}` : t('Any stylist', locale)} · {b.reference}</span>
        {movedId === b.id && <span className="vacc-bk__moved" role="status"><Icon name="check" size={16} />{t('Your visit is moved.', locale)}</span>}
        {b.rated && <span className="vacc-bk__stars"><Icon name="star" size={15} />{t('You gave {n} out of 5', locale).replace('{n}', String(b.rated))}</span>}
      </div>
      {!upcomingConfirmed(b) && <span className={`tag ${TAG_CLASS[b.status] ?? ''}`}>{t(STATUS[b.status] ?? b.status, locale)}</span>}
      {upcomingConfirmed(b) && rescheduleId !== b.id && (
        <div className="vacc-acts">
          <button type="button" className="vacc-btn" disabled={busy} id={`change-${b.id}`} onClick={(e) => changeTime(b, e.currentTarget)}><Icon name="clock" size={17} />{t('Change the time', locale)}</button>
          <button type="button" className="vacc-btn" disabled={busy} onClick={() => cancel(b)}><Icon name="xmark" size={17} />{t('Cancel booking', locale)}</button>
        </div>
      )}
      {canReview(b) && (
        <div className="vacc-acts">
          <button type="button" className="vacc-btn" aria-expanded={rateId === b.id} onClick={() => { setError(null); setRateId(rateId === b.id ? null : b.id); }}><Icon name="star" size={17} />{t('Rate your stylist', locale)}</button>
        </div>
      )}
      {rateId === b.id && (
        <RateBooking bookingId={b.id} onClose={() => setRateId(null)} locale={locale}
          onDone={(rated) => { setItems((list) => list.map((x) => (x.id === b.id ? { ...x, rated } : x))); setRateId(null); }} />
      )}
      {rescheduleId === b.id && (
        <ChangeTime booking={b} onClose={keepTime} locale={locale}
          onDone={(startsAt) => {
            setItems((list) => list.map((x) => (x.id === b.id ? { ...x, starts_at: startsAt } : x)));
            setRescheduleId(null);
            setMovedId(b.id);
          }} />
      )}
    </li>
  );

  return (
    <>
      {dialog}
      {error && <p className="vacc__note is-bad" role="alert">{error}</p>}
      <section className="vacc-set">
        <h3>{t('Coming up', locale)}</h3>
        {next.length ? <ul className="vacc-bks">{next.map(card)}</ul>
          : <p className="vacc-set__text">{t('Nothing booked right now.', locale)} {canBook && <BookLink className="vacc-link" iconSize={15}>{t('Book a visit', locale)}</BookLink>}</p>}
      </section>
      {past.length > 0 && <section className="vacc-set"><h3>{t('Earlier visits', locale)}</h3><ul className="vacc-bks">{past.map(card)}</ul></section>}
    </>
  );
}
