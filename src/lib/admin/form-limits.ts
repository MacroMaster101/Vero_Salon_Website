/** The longest answers the team's forms take: the boxes stop there and the server checks again.
    The database has its own, roomier limits (migration 0034). */
export const LIMITS = {
  serviceName: 80, serviceDescription: 280, price: 1_000_000, minutes: 720,
  lookTitle: 60, lookLine: 80,
  personName: 60, role: 40,
  reason: 100, closure: 80,
  slug: 60,
} as const;

/** "2027-02-31" looks like a date but is none. */
export const isRealDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);
/** Today in Sri Lanka, as a date box wants it. */
export const salonToday = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
