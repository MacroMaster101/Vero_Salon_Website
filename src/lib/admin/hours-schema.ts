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
}).superRefine((d, ctx) => {
  const s = d.break_start_minute, e = d.break_end_minute;
  if (s == null && e == null) return;
  if (s == null || e == null) {
    ctx.addIssue({ code: 'custom', message: 'Set both the break start and end, or neither.' });
  } else if (!(d.open_minute < s && s < e && e < d.close_minute)) {
    ctx.addIssue({ code: 'custom', message: 'The break must start after opening and end before closing.' });
  }
});
