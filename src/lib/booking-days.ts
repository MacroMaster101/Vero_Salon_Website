import { localDate, type DateParts } from '@/lib/i18n/local-date';
import { minutesToLabel } from '@/lib/format';
import { toUtcInstant } from '@/lib/time';

const TZ = 'Asia/Colombo';
const HORIZON_DAYS = 60; // how far ahead people can book

/** Every day that can be booked, today (at the salon) first, as YYYY-MM-DD. */
export function bookableDays(now = new Date()): string[] {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now);
  return Array.from({ length: HORIZON_DAYS + 1 }, (_, i) => new Date(Date.parse(today) + i * 86_400_000).toISOString().slice(0, 10));
}

/** Full weeks (Monday first) from the first bookable day to the last; the edges hold days that can't be booked. */
export function calendarWeeks(days: string[]): string[][] {
  const first = Date.parse(days[0]!), last = Date.parse(days.at(-1)!);
  const weeks: string[][] = [];
  for (let at = first - ((new Date(first).getUTCDay() + 6) % 7) * 86_400_000; at <= last; at += 7 * 86_400_000) {
    weeks.push(Array.from({ length: 7 }, (_, i) => new Date(at + i * 86_400_000).toISOString().slice(0, 10)));
  }
  return weeks;
}

/** Part of a YYYY-MM-DD in words, never shifted by the visitor's own timezone. */
export const dayLabel = (day: string, locale: string, opts: DateParts) =>
  localDate(`${day}T00:00:00Z`, locale, { ...opts, timeZone: 'UTC' });

const minuteOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const timeLabel = (time: string, locale: string) => minutesToLabel(minuteOf(time), locale);
export const timeRange = (time: string, minutes: number, locale: string) =>
  `${timeLabel(time, locale)} – ${minutesToLabel(minuteOf(time) + minutes, locale)}`;

/** Split a day's times into the parts people think in; empty parts are left out. */
export function partsOfDay(slots: string[]) {
  return [
    { label: 'Morning', slots: slots.filter((s) => minuteOf(s) < 720) },
    { label: 'Afternoon', slots: slots.filter((s) => minuteOf(s) >= 720 && minuteOf(s) < 1020) },
    { label: 'Evening', slots: slots.filter((s) => minuteOf(s) >= 1020) },
  ].filter((p) => p.slots.length > 0);
}

/** The parts of a day with the salon's off time (minutes) in its place: `offFirst` = before this part, `offAt` = before that slot in it, `offLast` = after the last part. */
export function partsWithOff(slots: string[], off?: { from: number; to: number }) {
  let shown = !off;
  const parts = partsOfDay(slots).map((part) => {
    const at = shown ? -1 : part.slots.findIndex((s) => minuteOf(s) >= off!.to);
    if (at >= 0) shown = true;
    return { ...part, offFirst: at === 0, offAt: at > 0 ? at : null };
  });
  return { parts, offLast: !shown && parts.length > 0 };
}

/** A calendar file (.ics) for the visit, which every phone and computer calendar opens. */
export function visitIcs(v: { reference: string; date: string; time: string; minutes: number; services: string[]; place: string }): string {
  const start = minuteOf(v.time);
  const stamp = (iso: string) => iso.replace(/[-:]|\.\d{3}/g, '');
  const text = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vero Salon//Booking//EN', 'BEGIN:VEVENT',
    `UID:${v.reference}@verosalon.lk`, `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(toUtcInstant(v.date, start, TZ))}`, `DTEND:${stamp(toUtcInstant(v.date, start + v.minutes, TZ))}`,
    'SUMMARY:Vero Salon', `DESCRIPTION:${text(`${v.services.join(', ')} (${v.reference})`)}`, `LOCATION:${text(v.place)}`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
