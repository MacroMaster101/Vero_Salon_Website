'use client';
import { Fragment, useEffect, useState, useTransition } from 'react';
import { rescheduleMyBooking } from '@/app/account/booking-actions';
import type { AccountBooking } from '@/app/account/bookings-list';
import { getAvailability, getMonthHolidays } from '@/app/book/actions';
import { DayCalendar } from '@/components/booking/day-calendar';
import { OffRow, type OffTime } from '@/components/booking/off-time';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import { bookableDays, dayLabel, partsWithOff, timeLabel } from '@/lib/booking-days';
import { nightLabel, visitDayKey, visitTime } from '@/lib/visit-time';
import { t } from '@/lib/i18n/translations';
import { toUtcInstant } from '@/lib/time';

const TZ = 'Asia/Colombo';

/** Move a visit: the day on the booking page's calendar, then its free times beside it. Styles: account.css. */
export function ChangeTime({ booking, onClose, onDone, locale }: {
  booking: AccountBooking; onClose: () => void; onDone: (startsAt: string) => void; locale: string;
}) {
  const [days] = useState(() => bookableDays());
  const [now] = useState(() => ({ day: visitDayKey(booking.starts_at), time: visitTime(booking.starts_at) }));
  const [day, setDay] = useState(days.includes(now.day) ? now.day : days[0]!);
  const [time, setTime] = useState<string | null>(null);
  const [got, setGot] = useState<{ key: string; slots: string[] | null; off?: OffTime } | null>(null); // slots null: no internet
  const [holidays, setHolidays] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [saving, save] = useTransition();
  const [ask, dialog] = useConfirm();
  const key = `${day} ${tries}`, slots = got?.key === key ? got.slots : undefined; // undefined: on its way

  useEffect(() => {
    let stale = false;
    getAvailability({ serviceIds: booking.service_ids?.length ? booking.service_ids : [booking.service_id], stylistId: booking.stylist_id, date: day, moving: booking.id })
      // the time they have now is not a move
      .catch(() => null).then((found) => { if (!stale) setGot({ key, slots: found?.slots.filter((s) => day !== now.day || s !== now.time) ?? null, off: found?.off }); });
    return () => { stale = true; };
  }, [booking, day, key, now]);
  useEffect(() => {
    let stale = false;
    for (const month of new Set(days.map((d) => d.slice(0, 7)))) {
      getMonthHolidays(Number(month.slice(0, 4)), Number(month.slice(5)) - 1).then((map) => { if (!stale) setHolidays((had) => ({ ...had, ...map })); }, () => {});
    }
    return () => { stale = true; };
  }, [days]);

  const { parts, offLast } = partsWithOff(slots ?? [], got?.off), offRow = got?.off && <OffRow off={got.off} locale={locale} />;
  const date = (d: string, at: string) => nightLabel(dayLabel(d, locale, { weekday: 'short', day: 'numeric', month: 'short' }), at, locale);
  const words = (d: string, at: string) => <dd><span>{date(d, at)},</span> <span>{timeLabel(at, locale)}</span></dd>;
  async function confirm() {
    if (!time) return;
    const message = t('Move your visit from {old} to {new}?', locale)
      .replace('{old}', `${date(now.day, now.time)}, ${timeLabel(now.time, locale)}`).replace('{new}', `${date(day, time)}, ${timeLabel(time, locale)}`);
    if (await ask({ message, confirmLabel: 'Move my visit', cancelLabel: 'Go back', danger: false })) move(time);
  }
  const move = (time: string) => save(async () => {
    setError(null);
    const res = await rescheduleMyBooking(booking.id, day, time).catch(() => null);
    if (res?.ok) { onDone(toUtcInstant(day, Number(time.slice(0, 2)) * 60 + Number(time.slice(3)), TZ)); return; }
    setError(res ? res.message : "We couldn't reach the salon. Check your internet and try again, or call us.");
    if (res) { setTime(null); setTries((n) => n + 1); } // that time may be gone: look again
  });

  return (
    <div className="vacc-when">
      {dialog}
      <div className="vacc-when__parts">
        <DayCalendar days={days} day={day} onDay={(d) => { setError(null); setTime(null); setDay(d); }} holidays={holidays} locale={locale} />
        <section className="vacc-when__times" aria-label={t('Time', locale)} aria-busy={slots === undefined}>
          <header>
            <span aria-hidden="true"><Icon name="clock" size={20} /></span>
            <h4>{dayLabel(day, locale, { weekday: 'long', day: 'numeric', month: 'long' })}</h4>
          </header>
          {slots === undefined ? (
            <div className="vacc-when__slots" role="status" aria-label={t('Loading times…', locale)}>{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
          ) : slots === null ? (
            <p>{t("We couldn't load the times. Check your internet.", locale)} <button type="button" className="vacc-link" onClick={() => setTries((n) => n + 1)}>{t('Try again', locale)}</button></p>
          ) : slots.length === 0 ? <p>{t('No open times that day. Pick another date.', locale)}</p>
          : <>{parts.map((part) => (
            <Fragment key={part.label}>
            {part.offFirst && <div>{offRow}</div>}
            <div role="group" aria-label={t(part.label, locale)}>
              <h5><Icon name={part.label === 'Evening' ? 'moon' : 'sun'} size={16} />{t(part.label, locale)}</h5>
              <div className="vacc-when__slots">
                {part.slots.map((s, i) => <Fragment key={s}>{i === part.offAt && offRow}<button type="button" aria-pressed={s === time} onClick={() => setTime(s)}>{timeLabel(s, locale)}</button></Fragment>)}
              </div>
            </div>
            </Fragment>
          ))}{offLast && <div>{offRow}</div>}</>}
        </section>
        <div className="vacc-when__end">
          {error && <p className="vacc__note is-bad" role="alert">{t(error, locale)}</p>}
          <dl>
            <div><dt>{t('Your time now', locale)}</dt>{words(now.day, now.time)}</div>
            <div className={time ? 'is-new' : ''}><dt>{t('New time', locale)}</dt>{time ? words(day, time) : <dd>{t('Pick a time', locale)}</dd>}</div>
          </dl>
          <button type="button" className="vacc-btn" onClick={onClose} disabled={saving}>{t('Keep my time', locale)}</button>
          <button type="button" className="vacc-btn vacc-btn--main" onClick={confirm} disabled={!time || saving}>{t(saving ? 'Saving…' : 'Confirm new time', locale)}</button>
        </div>
      </div>
    </div>
  );
}
