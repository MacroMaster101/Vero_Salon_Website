'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { cardColumns, myCardSchema, MOST_TAGS } from '@/lib/admin/stylist-schema';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireRole } from '@/lib/supabase/auth';

/** Staff save their own card: description, best at and tools. Which card it is comes from their login, never from the form. */
export async function saveMyCard(fd: FormData): Promise<{ ok: true } | { error: string }> {
  const { stylistId } = await requireRole(['staff', 'owner'], '/staff/card');
  if (!stylistId) return { error: 'Your account isn’t linked to a stylist card yet.' };
  const parsed = myCardSchema.safeParse(Object.fromEntries(['tags', 'about', 'about_si', 'tools'].map((k) => [k, fd.get(k) ?? ''])));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const admin = createAdminClient(); // staff may not write to stylists themselves
  const { data: was } = await admin.from('stylists').select('tags').eq('id', stylistId).single();
  if (parsed.data.tags.length > Math.max(MOST_TAGS, was?.tags.length ?? 0)) return { error: `Pick up to ${MOST_TAGS}.` };
  const { error } = await admin.from('stylists').update(cardColumns(parsed.data, Boolean(fd.get('had_card')))).eq('id', stylistId);
  if (error) return { error: saveProblem(error) };
  for (const path of ['/staff/card', '/admin/stylists', '/owner/team', '/stylists', '/book', '/']) revalidatePath(path);
  return { ok: true };
}
