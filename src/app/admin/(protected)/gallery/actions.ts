'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { galleryInputSchema } from '@/lib/admin/gallery-schema';

type Result = { ok: true } | { error: string };
const PATH = '/admin/gallery';

function parse(fd: FormData) {
  return galleryInputSchema.safeParse({
    title: fd.get('title') ?? '',
    tag: fd.get('tag') ?? '',
    category: fd.get('category') ?? '',
    image_url: fd.get('image_url') ?? '',
    video_url: fd.get('video_url') ?? '',
    sort_order: fd.get('sort_order') ?? '0',
    is_active: fd.get('is_active') ? 'true' : '',
  });
}
/* video_url only goes to the database when there is a video to save or one
   to clear, so saving still works before migration 0021 (the column) is live */
function row(data: ReturnType<typeof parse> & { success: true }, fd: FormData) {
  const { video_url, ...rest } = data.data;
  return video_url || fd.get('had_video') ? { ...rest, video_url } : rest;
}
function revalidate() { revalidatePath(PATH); revalidatePath('/'); }

export async function createGalleryItem(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const parsed = parse(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  const { error } = await sb.from('gallery').insert(row(parsed, fd));
  if (error) return { error: error.message };
  revalidate();
  return { ok: true };
}

export async function updateGalleryItem(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const id = String(fd.get('id') ?? '');
  if (!id) return { error: 'Missing gallery id' };
  const parsed = parse(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  const { error } = await sb.from('gallery').update(row(parsed, fd)).eq('id', id);
  if (error) return { error: error.message };
  revalidate();
  return { ok: true };
}

export async function deleteGalleryItem(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const id = String(fd.get('id') ?? '');
  if (!id) return { error: 'Missing gallery id' };
  const sb = await createClient();
  const { error } = await sb.from('gallery').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidate();
  return { ok: true };
}
