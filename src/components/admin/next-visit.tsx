import { localDate, type DateParts } from '@/lib/i18n/local-date';
import { Icon } from '@/components/ui/icon';
import { nextVisit } from '@/lib/admin/home';
import { SALON_TZ, salonDayKey, type BookingJoinRow } from '@/lib/booking-rows';
import { clockText, MIDNIGHT, nightLabel, visitDay, visitDayKey, visitTime } from '@/lib/visit-time';
import { t } from '@/lib/i18n/translations';

/** A salon-time date in the reader's language. */
export function salonDate(iso: string, locale: string, o: DateParts): string {
  return localDate(iso, locale, { timeZone: SALON_TZ, ...o });
}

/** The big red card on the admin and owner home: who is in the chair, or who comes next. */
export function NextVisit({ rows, now, locale, failed }: { rows: BookingJoinRow[]; now: Date; locale: string; failed: boolean }) {
  const next = nextVisit(rows, now);
  if (!next) {
    return (
      <section className="anext anext--none" aria-label={t('Next visit', locale)}>
        <div className="anext__who">
          <h2>{t(failed ? 'Bookings did not load' : 'No visits booked yet', locale)}</h2>
          <p>{t(failed ? 'Refresh the page to try again.' : 'The next booking will show here as soon as it comes in.', locale)}</p>
        </div>
      </section>
    );
  }
  const start = new Date(next.starts_at);
  const clock = clockText(start, locale);
  const today = visitDayKey(next.starts_at) === salonDayKey(now), late = visitTime(next.starts_at);
  const day = today ? t(late === MIDNIGHT ? 'Tonight' : 'Today', locale)
    : nightLabel(salonDate(visitDay(next.starts_at).toISOString(), locale, { weekday: 'long', day: 'numeric', month: 'long' }), late, locale);
  return (
    <section className="anext" aria-label={t('Next visit', locale)}>
      <div className="anext__when">
        <span>{t(start <= now ? 'In the chair now' : 'Next visit', locale)}</span>
        <b>{clock}</b>
        <small>{day}</small>
      </div>
      <div className="anext__who">
        <h2>{next.customer_name}</h2>
        <p><Icon name="scissors" size={16} /> {t(next.services?.name ?? 'Unknown service', locale)}</p>
        <p><Icon name="user" size={16} /> {next.stylists?.name ?? t('Any stylist', locale)}</p>
      </div>
      <a className="anext__call" href={`tel:${next.customer_phone}`}><Icon name="phone" size={17} /> {t('Call', locale)}</a>
    </section>
  );
}
