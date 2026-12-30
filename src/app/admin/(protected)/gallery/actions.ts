'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { galleryInputSchema } from '@/lib/admin/gallery-schema';
import { nextPlace } from '@/lib/admin/next-place';
import { removeUnusedUploads } from '@/lib/admin/unused-uploads';

type Result = { ok: true } | { error: string };
const PATH = '/admin/gallery';

function parse(fd: FormData) {
  return galleryInputSchema.safeParse({
    title: fd.get('title') ?? '',
    tag: fd.get('tag') ?? '',
    category: fd.get('category') ?? '',
    image_url: fd.get('image_url') ?? '',
    video_url: fd.get('video_url') ?? '',
    is_active: fd.get('is_active') ? 'true' : '',
  });
}
/* video_url only goes to the database when there is a video to save or one
   to clear, so saving still works before migration 0021 (the column) is live */
function row(data: ReturnType<typeof parse> & { success: true }, fd: FormData) {
  const { video_url, ...rest } = data.data;
  return video_url || fd.get('had_video') ? { ...rest, video_url } : rest;
}
function revalidate() { revalidatePath(PATH); revalidatePath('/owner/photos'); revalidatePath('/lookbook'); revalidatePath('/'); }

/** "bridal" goes under the button "Bridal" that is there already, instead of making a second one */
async function sameTag(sb: Awaited<ReturnType<typeof createClient>>, tag: string): Promise<string> {
  const { data } = await sb.from('gallery').select('tag');
  return data?.find((g) => g.tag.toLowerCase() === tag.toLowerCase())?.tag ?? tag;
}

export async function createGalleryItem(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const parsed = parse(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  const { error } = await sb.from('gallery').insert({ ...row(parsed, fd), tag: await sameTag(sb, parsed.data.tag), sort_order: await nextPlace(sb, 'gallery') });
  if (error) return { error: saveProblem(error) };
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
  const { data: old } = await sb.from('gallery').select('*').eq('id', id).maybeSingle();
  const others = await sameTag(sb, parsed.data.tag);
  // renaming "bridal" to "Bridal" on the only look with that word has to work
  const tag = old && others === old.tag ? parsed.data.tag : others;
  const { error } = await sb.from('gallery').update({ ...row(parsed, fd), tag }).eq('id', id);
  if (error) return { error: saveProblem(error) };
  await removeUnusedUploads([old?.image_url, old?.video_url]);
  revalidate();
  return { ok: true };
}

export async function deleteGalleryItem(fd: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const id = String(fd.get('id') ?? '');
  if (!id) return { error: 'Missing gallery id' };
  const sb = await createClient();
  const { data: old, error } = await sb.from('gallery').delete().eq('id', id).select('*');
  if (error) return { error: saveProblem(error) };
  await removeUnusedUploads((old ?? []).flatMap((g) => [g.image_url, g.video_url]));
  revalidate();
  return { ok: true };
}
