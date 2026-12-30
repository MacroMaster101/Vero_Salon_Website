// Booking → display-row mapping shared by the admin dashboard and the owner
// dashboard. Days are bucketed by the salon's local calendar (Asia/Colombo).
import { visitDayKey, visitWhen } from '@/lib/visit-time';
import { toUtcInstant } from '@/lib/time';
import type { Booking } from '@/lib/supabase/types';
import type { BookingRow } from '@/components/admin/bookings-table';

export const SALON_TZ = 'Asia/Colombo';
export type BookingJoinRow = Booking & { services: { name: string } | null; stylists: { name: string } | null };

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: SALON_TZ, year: 'numeric', month: '2-digit', day: '2-digit' });

export function toBookingRow(b: BookingJoinRow, locale = 'en'): BookingRow {
  return {
    id: b.id,
    reference: b.reference,
    customerName: b.customer_name,
    customerPhone: b.customer_phone,
    serviceName: b.services?.name ?? 'Unknown service',
    stylistName: b.stylists?.name ?? 'Any',
    whenLabel: visitWhen(b.starts_at, locale),
    status: b.status,
  };
}

export function salonDayKey(d: Date): string {
  return dayFmt.format(d);
}

/** Filter for the desk's lists: from today on, plus yesterday's visits nobody has closed yet (the salon works past midnight). */
export function deskFilter(now: Date): string {
  const today = salonDayKey(now), yesterday = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
  return `starts_at.gte."${toUtcInstant(today, 0, SALON_TZ)}",and(status.eq.confirmed,starts_at.gte."${toUtcInstant(yesterday, 0, SALON_TZ)}")`;
}

export function splitTodayUpcoming(rows: BookingJoinRow[], now: Date = new Date(), locale = 'en') {
  const todayKey = dayFmt.format(now);
  const today: BookingRow[] = [];
  const upcoming: BookingRow[] = [];
  const open: BookingRow[] = []; // yesterday's, not closed yet
  for (const b of rows) {
    const key = visitDayKey(b.starts_at);
    if (key === todayKey) today.push(toBookingRow(b, locale));
    else if (key > todayKey) upcoming.push(toBookingRow(b, locale));
    else if (b.status === 'confirmed') open.push(toBookingRow(b, locale));
  }
  return { open, today, upcoming };
}
