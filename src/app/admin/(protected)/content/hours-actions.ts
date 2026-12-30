'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { hoursDaySchema } from '@/lib/admin/hours-schema';

type Result = { ok: true } | { error: string };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PATH = '/admin/content';

export async function saveHours(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const rows = [];
  for (let dow = 0; dow <= 6; dow++) {
    const parsed = hoursDaySchema.safeParse({
      day_of_week: dow,
      open_minute: fd.get(`open_${dow}`) ?? '0',
      close_minute: fd.get(`close_${dow}`) ?? '0',
      break_start_minute: fd.get(`break_start_${dow}`) ?? '',
      break_end_minute: fd.get(`break_end_${dow}`) ?? '',
      is_closed: fd.get(`closed_${dow}`) ? 'true' : '',
    });
    if (!parsed.success) return { error: `${DAYS[dow]}: ${parsed.error.issues[0]?.message ?? 'invalid'}` };
    rows.push(parsed.data);
  }
  const sb = await createClient();
  const { error } = await sb.from('business_hours').upsert(rows, { onConflict: 'day_of_week' });
  if (error) return { error: saveProblem(error) };
  revalidatePath(PATH);
  revalidatePath('/owner/hours');
  revalidatePath('/visit');
  revalidatePath('/');
  return { ok: true };
}
