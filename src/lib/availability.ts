// Pure slot-availability maths: given business hours, busy/blocked intervals and
// a service duration, compute the open start times. No I/O, so it is fully
// unit-tested (see tests/availability.test.ts) and reused by the booking flow.
export type Interval = { startMin: number; endMin: number };

// One day's opening hours, with an optional break (e.g. 6 AM – 2 PM, then
// 6 PM – midnight = open 360, close 1440, break 840 – 1080).
export type DayHours = {
  open_minute: number;
  close_minute: number;
  break_start_minute?: number | null;
  break_end_minute?: number | null;
  is_closed?: boolean;
};

/** the day's break as an interval, or null when there is none */
export function breakInterval(hours: DayHours): Interval | null {
  const s = hours.break_start_minute, e = hours.break_end_minute;
  return s != null && e != null && e > s ? { startMin: s, endMin: e } : null;
}

/** true when [startMin, endMin) fits inside opening hours and misses the break */
export function fitsHours(hours: DayHours, startMin: number, endMin: number): boolean {
  if (hours.is_closed || startMin < hours.open_minute || endMin > hours.close_minute) return false;
  const br = breakInterval(hours);
  return !br || !overlaps(startMin, endMin, br);
}

/** true when the salon is open at this minute of the day (not in the break) */
export function isOpenAt(hours: DayHours, minute: number): boolean {
  return fitsHours(hours, minute, minute + 1);
}

export type ComputeArgs = {
  date: string; // YYYY-MM-DD (local salon day)
  hours: DayHours;
  durationMin: number;
  stepMin: number; // grid granularity, e.g. 30
  busy: Interval[]; // booked + blocked intervals in minutes-from-midnight
  tz: string;
};

function overlaps(aStart: number, aEnd: number, b: Interval): boolean {
  return aStart < b.endMin && b.startMin < aEnd;
}

// Returns open start times as 'HH:MM' (24h). Pure + deterministic.
export function computeOpenSlots(args: ComputeArgs): string[] {
  const { hours, durationMin, stepMin, busy } = args;
  if (hours.is_closed) return [];
  const out: string[] = [];
  const br = breakInterval(hours);
  for (let start = hours.open_minute; start + durationMin <= hours.close_minute; start += stepMin) {
    const end = start + durationMin;
    if (br && overlaps(start, end, br)) continue;
    if (busy.some((b) => overlaps(start, end, b))) continue;
    const h = Math.floor(start / 60), m = start % 60;
    out.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return out;
}

// Drop 'HH:MM' start times that have already passed for a given salon-local
// date. `toMs(hhmm)` converts a slot to its UTC epoch ms (injected so this stays
// timezone-pure). For a future date every slot is after `nowMs`, so nothing is
// dropped; for today, slots strictly before `nowMs` are removed (the boundary
// slot where toMs === nowMs is kept).
export function dropPastSlots(
  slots: string[],
  toMs: (hhmm: string) => number,
  nowMs: number,
): string[] {
  return slots.filter((hhmm) => toMs(hhmm) >= nowMs);
}
