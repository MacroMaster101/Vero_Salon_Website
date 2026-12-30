'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { cardColumns, stylistInputSchema } from '@/lib/admin/stylist-schema';
import { slugify } from '@/lib/admin/service-schema';
import { uniqueSlug } from '@/lib/staff/invite-rules';
import { nextPlace } from '@/lib/admin/next-place';
import { syncStylistToProfiles } from '@/lib/identity/sync';

type Result = { ok: true } | { error: string };
const PATH = '/admin/stylists';

/** A linked login's Google photo or drawn face is on the card already: it stays as it is, unchecked. */
const keepsPhoto = (fd: FormData) => Boolean(fd.get('had_avatar')) && fd.get('avatar_url') === fd.get('had_avatar');

function parse(fd: FormData, keep = false) {
  return stylistInputSchema.safeParse({
    name: fd.get('name') ?? '',
    role: fd.get('role') ?? '',
    tags: fd.get('tags') ?? '',
    avatar_url: keep ? '' : fd.get('avatar_url') ?? '',
    is_active: fd.get('is_active') ? 'true' : '',
    location: fd.get('location') || 'pasyala',
    about: fd.get('about') ?? '',
    about_si: fd.get('about_si') ?? '',
    tools: fd.get('tools') ?? '',
  });
}
/* the salon only goes to the database when it is not the usual one (or was not), so saving still works before migration 0022 is live */
function row(parsed: ReturnType<typeof parse> & { success: true }, fd: FormData) {
  const { location, ...rest } = cardColumns(parsed.data, Boolean(fd.get('had_card')));
  const had = String(fd.get('had_location') ?? 'pasyala');
  return { ...rest, ...(location !== 'pasyala' || had !== 'pasyala' ? { location } : {}) };
}
/** What the web dev typed; the owner's form has no slug. */
const typedSlug = (role: string, fd: FormData) => (role === 'webdev' ? slugify(String(fd.get('slug') ?? '')) : '');
const problem = (e: { code?: string; message: string }) => (e.code === '23505' ? 'That slug is already used.' : saveProblem(e));
function revalidate() { for (const path of [PATH, '/owner/team', '/stylists', '/book', '/']) revalidatePath(path); }

export async function createStylist(fd: FormData): Promise<Result> {
  const { role } = await requireRole(['owner'], PATH);
  const parsed = parse(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  // the name in links is made here once and kept, so old links go on working after a rename
  const { data: all } = await sb.from('stylists').select('slug');
  const slug = typedSlug(role, fd) || uniqueSlug(slugify(parsed.data.name) || 'stylist', (all ?? []).map((x) => x.slug));
  const { error } = await sb.from('stylists').insert({ ...row(parsed, fd), slug, sort_order: await nextPlace(sb, 'stylists') });
  if (error) return { error: problem(error) };
  revalidate();
  return { ok: true };
}

export async function updateStylist(fd: FormData): Promise<Result> {
  const { role } = await requireRole(['owner'], PATH);
  const id = String(fd.get('id') ?? '');
  if (!id) return { error: 'Missing stylist id' };
  const keep = keepsPhoto(fd);
  const parsed = parse(fd, keep);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  const slug = typedSlug(role, fd);
  const { avatar_url, ...rest } = row(parsed, fd);
  const { error } = await sb.from('stylists').update({ ...rest, ...(keep ? {} : { avatar_url }), ...(slug ? { slug } : {}) }).eq('id', id);
  if (error) return { error: problem(error) };
  // Mirror identity fields onto any linked staff login so the person's name
  // and photo match everywhere (best-effort; never blocks the save).
  await syncStylistToProfiles(id, {
    name: parsed.data.name,
    ...(parsed.data.avatar_url !== null ? { avatarUrl: parsed.data.avatar_url } : {}),
  });
  revalidate();
  return { ok: true };
}

/** A card was moved to another salon's group. */
export async function moveStylist(id: string, place: string): Promise<Result> {
  await requireRole(['owner'], PATH);
  const location = (['pasyala', 'kaleliya', 'both'] as const).find((x) => x === place);
  if (!location || !id) return { error: 'Invalid input' };
  const sb = await createClient();
  const { error } = await sb.from('stylists').update({ location }).eq('id', id);
  if (error) return { error: saveProblem(error) };
  revalidate();
  return { ok: true };
}

export async function deleteStylist(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const id = String(fd.get('id') ?? '');
  if (!id) return { error: 'Missing stylist id' };
  const sb = await createClient();
  const { error } = await sb.from('stylists').delete().eq('id', id);
  if (error?.code === '23503') return { error: 'This stylist has bookings, so the card stays. Turn off "Show on the website" to hide it.' };
  if (error) return { error: saveProblem(error) };
  revalidate();
  return { ok: true };
}
