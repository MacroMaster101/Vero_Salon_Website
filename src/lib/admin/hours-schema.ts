// Zod schema for the admin business-hours editor (per-day open/close, an
// optional break, closed flag). Validates admin input server-side before
// persisting.
import { z } from 'zod';

export const hoursDaySchema = z.object({
  day_of_week: z.coerce.number().int().min(0).max(6),
  open_minute: z.coerce.number().int().min(0).max(1440),
  close_minute: z.coerce.number().int().min(0).max(1440),
  // '' = no break
  break_start_minute: z.preprocess((v) => (v === '' || v == null ? null : v), z.coerce.number().int().min(0).max(1440).nullable()),
  break_end_minute: z.preprocess((v) => (v === '' || v == null ? null : v), z.coerce.number().int().min(0).max(1440).nullable()),
  is_closed: z.coerce.boolean().default(false),
}).transform((d) => {
  // nobody sees a closed day's off time, but the database still checks it
  const s = d.break_start_minute, e = d.break_end_minute;
  const fits = s != null && e != null && d.open_minute < s && s < e && e < d.close_minute;
  return d.is_closed && !fits ? { ...d, break_start_minute: null, break_end_minute: null } : d;
}).superRefine((d, ctx) => {
  if (d.is_closed) return;
  if (d.open_minute >= d.close_minute) {
    ctx.addIssue({ code: 'custom', message: 'Opening must be before closing.' });
    return;
  }
  const s = d.break_start_minute, e = d.break_end_minute;
  if (s == null && e == null) return;
  if (s == null || e == null) {
    ctx.addIssue({ code: 'custom', message: 'Set both the start and end of the off time, or neither.' });
  } else if (!(d.open_minute < s && s < e && e < d.close_minute)) {
    ctx.addIssue({ code: 'custom', message: 'The off time must start after opening and end before closing.' });
  }
});
