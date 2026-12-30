// The last visit of a day can start at midnight. By the calendar that is already
// the next day, but at the salon it belongs to the evening before, so it is
// listed under that day and written as "Tue night, 29 Dec, 12:00 AM".
import { minutesToLabel } from './format';
import { localDate, type DateParts } from './i18n/local-date';

const TZ = 'Asia/Colombo';
const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const whenFmt = new Intl.DateTimeFormat('en-LK', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

/** 'HH:MM' of a visit starting at closing time */
export const MIDNIGHT = '24:00';

/** An instant on the day the visit belongs to; use it for the date, never for the time. */
export const visitDay = (iso: string) => new Date(Date.parse(iso) - 1);
/** That day as YYYY-MM-DD. */
export const visitDayKey = (iso: string) => dayFmt.format(visitDay(iso));
/** The start as 'HH:MM', with midnight as 24:00. */
export const visitTime = (iso: string) => { const at = clockFmt.format(new Date(iso)); return at === '00:00' ? MIDNIGHT : at; };

/** "Tuesday 29 December" → "Tuesday night 29 December" for a midnight visit. Sinhala says it in the time (රෑ 12:00). */
export const nightLabel = (label: string, time: string, locale = 'en') =>
  time === MIDNIGHT && locale !== 'si' ? label.replace(/^[A-Za-z]+/, '$& night') : label;

/** A salon-time date in the reader's language. */
export const dateText = (at: string | number | Date, locale: string, o: DateParts) =>
  localDate(at, locale, { timeZone: TZ, ...o }, 'en-LK');
/** The salon's clock at an instant in the reader's language: "10:00 AM", "10:00 පෙ.ව.". */
export const clockText = (at: string | number | Date, locale: string) => {
  const [h, m] = visitTime(new Date(at).toISOString()).split(':').map(Number) as [number, number];
  return minutesToLabel(h * 60 + m, locale);
};

/** Day and time for lists; emails and messages leave the language out and get English. */
export function visitWhen(iso: string, locale = 'en'): string {
  if (locale === 'si') return `${dateText(visitDay(iso), locale, { weekday: 'short', day: 'numeric', month: 'short' })}, ${clockText(iso, locale)}`;
  if (visitTime(iso) !== MIDNIGHT) return whenFmt.format(new Date(iso));
  return nightLabel(whenFmt.format(visitDay(iso)).replace(/\d+:\d+\s*[ap]\.?m\.?/i, '12:00 AM'), MIDNIGHT);
}
