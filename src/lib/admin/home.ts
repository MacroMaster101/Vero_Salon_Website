// Pure helpers for the admin home page (no server deps, so they are unit-tested).
import { localDate } from '@/lib/i18n/local-date';
import { SALON_TZ, salonDayKey } from '@/lib/booking-rows';
import { visitDayKey } from '@/lib/visit-time';
import { minutesOfDayInTz } from '@/lib/time';

interface Visit { starts_at: string; ends_at: string; status: string }
export interface StripDay { key: string; name: string; num: string; count: number; closed: boolean }

/** English key of the greeting for the salon's own time of day. */
export function homeGreeting(now: Date): string {
  const min = minutesOfDayInTz(now.toISOString(), SALON_TZ);
  return min < 12 * 60 ? 'Good morning' : min < 17 * 60 ? 'Good afternoon' : 'Good evening';
}

/** The visit going on now, or the next one still to come. Rows are sorted by start. */
export function nextVisit<T extends Visit>(rows: T[], now: Date): T | null {
  return rows.find((b) => b.status === 'confirmed' && new Date(b.ends_at) > now) ?? null;
}

/** Today and the six days after it, with how many visits are still on. */
export function weekStrip(rows: Visit[], closed: string[], now: Date, locale: string): StripDay[] {
  const start = new Date(`${salonDayKey(now)}T00:00:00Z`);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(d.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      name: localDate(d, locale, { weekday: 'short', timeZone: 'UTC' }),
      num: String(d.getUTCDate()),
      count: rows.filter((b) => b.status !== 'cancelled' && visitDayKey(b.starts_at) === key).length,
      closed: closed.includes(key),
    };
  });
}

/** Booked visits per stylist from now to six days on, busiest first; `any` = no stylist chosen. */
export function teamWeek(rows: (Visit & { stylist_id: string | null })[], stylists: { id: string; name: string }[], now: Date) {
  const end = new Date(`${salonDayKey(now)}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 6);
  const last = end.toISOString().slice(0, 10);
  const today = salonDayKey(now); // rows may start with last night's
  const week = rows.filter((b) => b.status !== 'cancelled' && visitDayKey(b.starts_at) >= today && visitDayKey(b.starts_at) <= last);
  const list = stylists.map((s) => ({ id: s.id, name: s.name, count: week.filter((b) => b.stylist_id === s.id).length }));
  return { list: list.sort((a, b) => b.count - a.count), any: week.filter((b) => !b.stylist_id).length };
}
