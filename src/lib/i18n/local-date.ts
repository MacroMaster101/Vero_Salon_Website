// Some browsers carry no Sinhala dates and quietly write English ones, which then
// differ from the page the server sent. So Sinhala dates are written here by hand.
// Months use the everyday names: the built-in ones are the old lunar names
// (January = "දුරුතු"), which people know from poya days.
const LONG = ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'];
const SHORT = ['ජන', 'පෙබ', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝ', 'සැප්', 'ඔක්', 'නොවැ', 'දෙසැ'];
const DAY_LONG = ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා'];
const DAY_SHORT = ['ඉරිදා', 'සඳුදා', 'අඟහ', 'බදාදා', 'බ්‍රහස්', 'සිකු', 'සෙන'];

/** The parts of a date the site shows. For times use `minutesToLabel` or `clockText`. */
export interface DateParts { weekday?: 'short' | 'long'; day?: 'numeric'; month?: 'short' | 'long'; year?: 'numeric'; timeZone?: string }

/** A date in the reader's language. `en`: which English, for the order of day and month. */
export function localDate(at: string | number | Date, locale: string, o: DateParts, en = 'en-GB'): string {
  const d = new Date(at);
  if (locale !== 'si') return new Intl.DateTimeFormat(en, o).format(d);
  // the calendar day in the asked timezone, as numbers
  const [y, m, day] = new Intl.DateTimeFormat('en-CA', { timeZone: o.timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(d).split('-').map(Number) as [number, number, number];
  const date = [
    o.year && y,
    o.month && (o.month === 'long' ? LONG : SHORT)[m - 1],
    o.day && day,
  ].filter(Boolean).join(' ');
  if (!o.weekday) return date;
  const name = (o.weekday === 'long' ? DAY_LONG : DAY_SHORT)[new Date(Date.UTC(y, m - 1, day)).getUTCDay()]!;
  return date ? `${date}${o.year ? ',' : ''} ${name}` : name;
}

/** How long ago, in the reader's language: "3 hours ago", "පැය 3කට පෙර". */
export function timeAgo(minutes: number, locale: string): string {
  const [n, unit] = minutes < 60 ? [minutes, 'minute'] as const
    : minutes < 60 * 24 ? [Math.round(minutes / 60), 'hour'] as const : [Math.round(minutes / 1440), 'day'] as const;
  if (locale !== 'si') return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-n, unit);
  if (unit === 'day' && n === 1) return 'ඊයේ';
  if (unit === 'day' && n === 2) return 'පෙරේදා';
  return `${{ minute: 'මිනිත්තු', hour: 'පැය', day: 'දින' }[unit]} ${n}කට පෙර`;
}
