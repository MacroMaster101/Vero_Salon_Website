'use server';
import { getSiteSettings } from '@/lib/settings/get';
import { bookingOpen, bookingStopped } from '@/lib/settings/schema';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getUser } from '@/lib/supabase/auth';
import { computeOpenSlots, dropPastSlots, breakInterval, fitsVisit, type Interval } from '@/lib/availability';
import { toUtcInstant, clampToDay } from '@/lib/time';
import { visitWhen } from '@/lib/visit-time';
import { createBookingSchema, type CreateBookingInput } from '@/lib/validators';
import { makeReference } from '@/lib/reference';
import { notifyBookingConfirmed } from '@/lib/notify';
import { getHolidayMap } from '@/lib/lk-holidays';
import { roleCanBook } from '@/lib/auth/roles';
import { bookableOnline } from '@/lib/stylist-location';

// Sri Lankan holidays for a month, as { 'YYYY-MM-DD': name }, read from our
// `holidays` DB table (never Google directly — see lib/lk-holidays). Used by the
// booking calendar to block holiday dates.
export async function getMonthHolidays(year: number, month0: number): Promise<Record<string, string>> {
  return getHolidayMap(year, month0);
}

const TZ = 'Asia/Colombo';
const STEP_MIN = 30;
const NIGHT_END = 2880; // a late visit can run into the next day, so look that far for others

// Busy intervals (confirmed bookings + blocks) for a stylist on a given salon-local day.
// `moving`: a booking that is getting another time, so its old time is not in its own way.
async function busyIntervals(stylistId: string | null, date: string, moving?: string): Promise<Interval[]> {
  const admin = createAdminClient();
  const dayStart = toUtcInstant(date, 0, TZ);
  const dayEnd = toUtcInstant(date, NIGHT_END, TZ);
  const nextDay = Date.parse(toUtcInstant(date, 1440, TZ));
  const intervals: Interval[] = [];

  let bq = admin.from('bookings').select('id,starts_at,ends_at,stylist_id')
    .eq('status', 'confirmed').gt('ends_at', dayStart).lt('starts_at', dayEnd);
  if (stylistId) bq = bq.eq('stylist_id', stylistId);
  const { data: bookings } = await bq;
  for (const b of bookings ?? []) {
    if (moving && b.id === moving) continue;
    intervals.push(clampToDay(b.starts_at, b.ends_at, dayStart, dayEnd));
  }

  const { data: blocks } = await admin.from('blocked_slots').select('starts_at,ends_at,stylist_id')
    .lt('starts_at', dayEnd).gt('ends_at', dayStart);
  for (const bl of blocks ?? []) {
    if (stylistId && bl.stylist_id && bl.stylist_id !== stylistId) continue;
    // a block that starts the next day (a day off) does not touch this evening's last visit
    if (Date.parse(bl.starts_at) >= nextDay) continue;
    const block = clampToDay(bl.starts_at, bl.ends_at, dayStart, dayEnd);
    // blocked until midnight: that takes the last visit, which starts at midnight, with it
    intervals.push(block.endMin === 1440 ? { ...block, endMin: 1441 } : block);
  }
  return intervals;
}

// Is the salon closed for the whole day (public holiday or manual closure)?
// The booking calendar greys these dates out, but that is a UI affordance only —
// a stale client or a direct server-action call would otherwise book straight
// through it, so both getAvailability and createBooking consult this.
async function isClosedForHoliday(date: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data } = await admin.from('holidays')
    .select('is_closed').eq('date', date).maybeSingle();
  return data?.is_closed === true;
}

/** `slots` can be booked; `taken` are times someone else has (nobody's details); `short` are free, but this visit would run into the next booking; `off` is the day's off time (minutes), until it is over. `moving`: the booking that is getting another time. */
export async function getAvailability(input: { serviceIds: string[]; stylistId: string | null; date: string; moving?: string }): Promise<{ slots: string[]; taken?: string[]; short?: string[]; off?: { from: number; to: number } }> {
  const sb = await createClient();
  if (input.serviceIds.length === 0) return { slots: [] as string[] };
  if (await isClosedForHoliday(input.date)) return { slots: [] as string[] };
  // Combined visit: availability must fit the summed duration of all services.
  // Admin client: a booking being moved may include a service hidden since, which
  // the public can't read. createBooking still refuses hidden services.
  const { data: rows } = await createAdminClient().from('services').select('duration_min').in('id', input.serviceIds);
  if (!rows || rows.length !== new Set(input.serviceIds).size) return { slots: [] as string[] };
  const durationMin = rows.reduce((sum, r) => sum + r.duration_min, 0);

  const parts = input.date.split('-').map(Number);
  const y = parts[0]!, m = parts[1]!, d = parts[2]!;
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const { data: hours } = await sb.from('business_hours').select('*').eq('day_of_week', dow).single();
  if (!hours || hours.is_closed) return { slots: [] as string[] };

  // Convert an 'HH:MM' slot to its UTC epoch ms so past times (today) drop out.
  // For a future date every slot is after now, so this is a no-op.
  const toMs = (hhmm: string) => {
    const [h, mi] = hhmm.split(':').map(Number);
    return new Date(toUtcInstant(input.date, h! * 60 + mi!, TZ)).getTime();
  };
  const now = Date.now();
  const open = (busy: Interval[], minutes = durationMin) => computeOpenSlots({ date: input.date, hours, durationMin: minutes, stepMin: STEP_MIN, busy, tz: TZ });
  const br = breakInterval(hours);
  const off = br && new Date(toUtcInstant(input.date, br.endMin, TZ)).getTime() > now ? { from: br.startMin, to: br.endMin } : undefined;
  // Taken = everyone is busy right at that time.
  const answer = (busy: Interval[][]) => {
    const free = new Set(busy.flatMap((b) => open(b, STEP_MIN)));
    const fits = new Set(busy.flatMap((b) => open(b)));
    const closed = busy.length > 0 ? dropPastSlots(open([]).filter((s) => !fits.has(s)), toMs, now) : [];
    return {
      slots: dropPastSlots([...fits].sort(), toMs, now),
      taken: closed.filter((s) => !free.has(s)),
      short: closed.filter((s) => free.has(s)),
      off,
    };
  };

  // "Any" stylist: a time is open if ANY active stylist is free → union.
  if (!input.stylistId) {
    // select('*'): `location` may not exist until migration 0022 is applied
    const { data: stylists } = await sb.from('stylists').select('*').eq('is_active', true);
    return answer(await Promise.all((stylists ?? []).filter(bookableOnline).map((s) => busyIntervals(s.id, input.date, input.moving))));
  }

  return answer([await busyIntervals(input.stylistId, input.date, input.moving)]);
}

export type CreateResult =
  | { ok: true; reference: string; whenLabel: string; stylistName: string; serviceName: string; serviceNames: string[]; priceLkr: number; durationMin: number; isGuest: boolean; email: string }
  | { ok: false; error: 'invalid' | 'slot_taken' | 'closed' | 'unknown'; message: string };

export async function createBooking(raw: CreateBookingInput): Promise<CreateResult> {
  const parsed = createBookingSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'invalid', message: 'Please check your details.' };
  const input = parsed.data;
  // Web settings: booking switched off (or maintenance) — never trust the UI alone.
  const settings = await getSiteSettings();
  if (!bookingOpen(settings)) return { ok: false, error: 'closed', message: bookingStopped(settings) ?? 'Online booking opens soon. Please call or WhatsApp us to book.' };

  const admin = createAdminClient();
  // Spam guard: the public form is unauthenticated, so cap bookings per phone.
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count: recent } = await admin.from('bookings').select('id', { count: 'exact', head: true })
    .eq('customer_phone', input.phone).gte('created_at', hourAgo);
  if ((recent ?? 0) >= 3) {
    return { ok: false, error: 'invalid', message: 'Too many bookings from this number — please call us instead.' };
  }
  const sessionUser = await getUser();
  if (sessionUser) {
    const { data: actorProfile } = await admin.from('profiles').select('role').eq('id', sessionUser.id).single();
    if (!roleCanBook((actorProfile?.role ?? null) as Parameters<typeof roleCanBook>[0])) {
      return { ok: false, error: 'invalid', message: 'Staff accounts can\'t place customer bookings.' };
    }
  }
  // Re-derive price + duration from DB for every chosen service (never trust
  // client). Dedupe ids, then preserve the client's order so the first pick
  // stays the "primary" service written to bookings.service_id.
  const serviceIds = Array.from(new Set(input.serviceIds));
  const { data: rows } = await admin.from('services').select('id,name,duration_min,price_lkr')
    .in('id', serviceIds).eq('is_active', true);
  if (!rows || rows.length !== serviceIds.length) {
    return { ok: false, error: 'invalid', message: 'One of those services is unavailable.' };
  }
  const services = serviceIds.map((id) => rows.find((r) => r.id === id)!);
  const primary = services[0]!;
  const totalDuration = services.reduce((sum, s) => sum + s.duration_min, 0);
  const totalPrice = services.reduce((sum, s) => sum + s.price_lkr, 0);
  const serviceNames = services.map((s) => s.name);
  const combinedName = serviceNames.length === 1
    ? serviceNames[0]!
    : `${serviceNames[0]} + ${serviceNames.length - 1} more`;

  const tparts = input.time.split(':').map(Number);
  const hh = tparts[0]!, mm = tparts[1]!;
  const startMin = hh * 60 + mm;
  const startsAt = toUtcInstant(input.date, startMin, TZ);
  const endsAt = toUtcInstant(input.date, startMin + totalDuration, TZ);

  // Reject already-passed times (a stale client could submit a slot we no
  // longer show; availability already trims these, this is the server guard).
  if (new Date(startsAt).getTime() < Date.now()) {
    return { ok: false, error: 'closed', message: 'That time has already passed — pick another slot.' };
  }

  // Re-check the holiday closure at insert time, for the same reason as hours.
  if (await isClosedForHoliday(input.date)) {
    return { ok: false, error: 'closed', message: 'We’re closed that day — pick another date.' };
  }

  // Re-check business hours at insert time (availability could be stale).
  const dparts = input.date.split('-').map(Number);
  const dow = new Date(Date.UTC(dparts[0]!, dparts[1]! - 1, dparts[2]!)).getUTCDay();
  const { data: hours } = await admin.from('business_hours')
    .select('open_minute, close_minute, break_start_minute, break_end_minute, is_closed').eq('day_of_week', dow).single();
  if (!hours || !fitsVisit(hours, startMin, totalDuration)) {
    return { ok: false, error: 'closed', message: 'We’re closed at that time — pick another slot.' };
  }

  // Sent twice (the first reply got lost on a weak connection)? Give back the
  // booking they already have. Every detail must match, not just the phone.
  const { data: sent } = await admin.from('bookings')
    .select('reference,service_ids,stylist_id,customer_name,customer_email,user_id')
    .eq('customer_phone', input.phone).eq('starts_at', startsAt).eq('status', 'confirmed')
    .gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString());
  const same = (sent ?? []).find((b) => b.customer_name === input.name && (b.customer_email ?? '') === (input.email || '')
    && b.user_id === (sessionUser?.id ?? null) && (!input.stylistId || b.stylist_id === input.stylistId)
    && (b.service_ids ?? []).join() === serviceIds.join());
  if (same) {
    const { data: st } = same.stylist_id
      ? await admin.from('stylists').select('name').eq('id', same.stylist_id).single() : { data: null };
    return { ok: true, reference: same.reference, whenLabel: visitWhen(startsAt), stylistName: st?.name ?? 'Next available stylist', serviceName: combinedName, serviceNames, priceLkr: totalPrice, durationMin: totalDuration, isGuest: !sessionUser, email: input.email || '' };
  }

  // Resolve stylist: chosen one, or first free for "any".
  const isFree = async (id: string) => !(await busyIntervals(id, input.date))
    .some((b) => startMin < b.endMin && b.startMin < startMin + totalDuration);
  let stylistId: string | null = input.stylistId;
  let stylistName = 'Next available stylist';
  if (stylistId) {
    const { data: st } = await admin.from('stylists').select('*').eq('id', stylistId).eq('is_active', true).single();
    if (!st || !bookableOnline(st)) return { ok: false, error: 'invalid', message: 'That stylist is unavailable.' };
    // Bookings can't overlap in the database, but time blocked by staff can.
    if (!(await isFree(stylistId))) return { ok: false, error: 'slot_taken', message: 'That time was just taken — pick another.' };
    stylistName = st.name;
  } else {
    const { data: stylists } = await admin.from('stylists').select('*').eq('is_active', true).order('sort_order');
    for (const s of (stylists ?? []).filter(bookableOnline)) {
      if (await isFree(s.id)) { stylistId = s.id; stylistName = s.name; break; }
    }
    if (!stylistId) return { ok: false, error: 'slot_taken', message: 'That time was just taken — pick another.' };
  }

  // Insert with retry on reference collision; the EXCLUDE constraint guards overlaps.
  for (let attempt = 0; attempt < 3; attempt++) {
    const reference = makeReference();
    const { error } = await admin.from('bookings').insert({
      reference, service_id: primary.id, service_ids: serviceIds, stylist_id: stylistId,
      customer_name: input.name, customer_phone: input.phone,
      customer_email: input.email || null, notes: input.notes,
      starts_at: startsAt, ends_at: endsAt, status: 'confirmed',
      user_id: sessionUser?.id ?? null,
    });
    if (!error) {
      // A customer with no saved number (Google sign-up) gets this one, so the
      // next booking fills it in. Only for a booking in their own name.
      if (sessionUser) {
        await admin.from('profiles').update({ phone: input.phone })
          .eq('id', sessionUser.id).eq('role', 'user').eq('full_name', input.name).is('phone', null);
      }
      const whenLabel = visitWhen(startsAt);
      await notifyBookingConfirmed({
        reference, customerName: input.name, customerEmail: input.email || null, customerPhone: input.phone,
        serviceName: serviceNames.join(', '), stylistName, whenLabel, priceLkr: totalPrice, durationMin: totalDuration,
      });
      return { ok: true, reference, whenLabel, stylistName, serviceName: combinedName, serviceNames, priceLkr: totalPrice, durationMin: totalDuration, isGuest: !sessionUser, email: input.email || '' };
    }
    if (error.code === '23505') continue; // reference collision → retry
    if (error.code === '23P01') return { ok: false, error: 'slot_taken', message: 'That time was just taken — pick another.' };
    return { ok: false, error: 'unknown', message: 'Something went wrong. Please call us.' };
  }
  return { ok: false, error: 'unknown', message: 'Could not generate a reference. Please retry.' };
}
