// Display formatters for money (LKR) and clock times. Pure and dependency-free.

export function money(n: number): string {
  return 'LKR ' + n.toLocaleString('en-LK');
}

// minutes-from-midnight → "10:00 AM" / "12:00 AM" (1440 = midnight)
export function minutesToLabel(min: number, locale?: string): string {
  if (min === 1440 && locale === 'si') {
    return 'රෑ 12:00';
  }
  const m = min % 1440;
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const period = h24 < 12 || h24 === 24 
    ? (locale === 'si' ? 'පෙ.ව.' : 'AM')
    : (locale === 'si' ? 'ප.ව.' : 'PM');
  let h12 = h24 % 12; if (h12 === 0) h12 = 12;
  // 1440 (midnight next day) and 0 both render as 12:00 AM
  return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
}

// A day's hours as text: "6:00 AM – 2:00 PM, 6:00 PM – 12:00 AM" when the day
// has a break, otherwise "10:00 AM – 12:00 AM".
export function hoursRangeLabel(
  h: { open_minute: number; close_minute: number; break_start_minute?: number | null; break_end_minute?: number | null },
  locale?: string,
): string {
  const range = (a: number, b: number) => `${minutesToLabel(a, locale)} – ${minutesToLabel(b, locale)}`;
  const bs = h.break_start_minute, be = h.break_end_minute;
  return bs != null && be != null
    ? `${range(h.open_minute, bs)}, ${range(be, h.close_minute)}`
    : range(h.open_minute, h.close_minute);
}

/** A link that starts a call. */
export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;
