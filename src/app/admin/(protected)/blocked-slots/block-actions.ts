'use server';
import { z } from 'zod';
import { LIMITS, isRealDate, salonToday } from '@/lib/admin/form-limits';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { toUtcInstant } from '@/lib/time';

const TZ = 'Asia/Colombo';
const PATH = '/admin/blocked-slots';

export async function createBlock(formData: FormData): Promise<{ error: string } | { ok: true }> {
  await requireRole(['receptionist', 'owner'], PATH); // defense-in-depth; RLS also enforces it
  const sb = await createClient();
  const date = String(formData.get('date') ?? '');
  const startMin = Number(formData.get('startMin'));
  const endMin = Number(formData.get('endMin'));
  const stylistRaw = String(formData.get('stylistId') ?? 'all');
  const reason = String(formData.get('reason') ?? '').trim().slice(0, LIMITS.reason);

  if (!isRealDate(date)) return { error: 'Pick a valid date.' };
  if (date < salonToday()) return { error: 'That day has passed. Pick today or later.' };
  if (stylistRaw !== 'all' && !z.guid().safeParse(stylistRaw).success) return { error: 'Pick a stylist.' };
  if (!Number.isInteger(startMin) || !Number.isInteger(endMin) || startMin < 0 || endMin > 1440 || endMin <= startMin) {
    return { error: 'End time must be after start time.' };
  }
  const { error } = await sb.from('blocked_slots').insert({
    stylist_id: stylistRaw === 'all' ? null : stylistRaw,
    starts_at: toUtcInstant(date, startMin, TZ),
    ends_at: toUtcInstant(date, endMin, TZ),
    reason,
  });
  if (error) return { error: saveProblem(error) };
  revalidatePath(PATH);
  revalidatePath('/admin');
  return { ok: true };
}

export async function deleteBlock(formData: FormData): Promise<{ error: string } | { ok: true }> {
  await requireRole(['receptionist', 'owner'], PATH); // defense-in-depth; RLS also enforces it
  const sb = await createClient();
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing block id' };
  const { error } = await sb.from('blocked_slots').delete().eq('id', id);
  if (error) return { error: saveProblem(error) };
  revalidatePath(PATH);
  return { ok: true };
}
