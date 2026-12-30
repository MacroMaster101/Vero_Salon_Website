'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireRole } from '@/lib/supabase/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { isSafeImageUrl } from '@/lib/admin/image-url';
import { mergeOrder } from '@/lib/admin/order';
import { removeUnusedUploads } from '@/lib/admin/unused-uploads';
import { isPeople, LOOK_CATEGORIES_KEY, lookCategories, same, type LookCategory } from '@/lib/look-categories';

type Result = { ok: true } | { error: string };
const PATH = '/admin/gallery';

const inputSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(24, 'Keep the name under 24 letters'),
  image_url: z.string().trim().default('').refine((v) => v === '' || isSafeImageUrl(v), 'Use an uploaded image'),
});

// The owner may not write site_content (0011), so after the role check this one list is saved as the server.
async function open() {
  await requireRole(['owner'], PATH);
  const sb = createAdminClient();
  const [stored, looks] = await Promise.all([
    sb.from('site_content').select('value').eq('key', LOOK_CATEGORIES_KEY).maybeSingle(),
    sb.from('gallery').select('tag').order('sort_order'),
  ]);
  const error = stored.error ?? looks.error; // never save over a list that could not be read
  return { sb, list: error ? [] : lookCategories(stored.data?.value, looks.data ?? []), error: error?.message };
}
async function save(sb: ReturnType<typeof createAdminClient>, list: LookCategory[]): Promise<Result> {
  const { error } = await sb.from('site_content').upsert({ key: LOOK_CATEGORIES_KEY, value: { list } });
  if (error) return { error: saveProblem(error) };
  for (const p of [PATH, '/owner/photos', '/lookbook', '/']) revalidatePath(p);
  return { ok: true };
}

/** Adds a category, or changes the one called `was`. */
export async function saveLookCategory(fd: FormData): Promise<Result> {
  const { sb, list, error } = await open();
  if (error) return { error };
  const was = String(fd.get('was') ?? '');
  const parsed = inputSchema.safeParse({ name: fd.get('name') ?? was, image_url: fd.get('image_url') ?? '' });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const { image_url } = parsed.data;
  const old = was ? list.find((c) => c.name === was) : undefined;
  if (was && !old) return { error: 'This category is gone. Refresh the page.' };
  const name = old && isPeople(old.name) ? old.name : parsed.data.name;
  if (list.some((c) => c !== old && same(c.name, name)) || (!old && isPeople(name))) return { error: 'There is already a category with this name' };

  const next = old ? list.map((c) => (c === old ? { name, image_url } : c)) : [...list, { name, image_url }];
  const res = await save(sb, next);
  if ('error' in res) return res;
  if (old && old.name !== name) {
    const moved = await sb.from('gallery').update({ tag: name }).eq('tag', old.name);
    if (moved.error) return { error: saveProblem(moved.error) };
  }
  await removeUnusedUploads([old?.image_url]);
  return res;
}

/** The order of the buttons, after a card was dragged. */
export async function saveLookOrder(names: string[]): Promise<Result> {
  const { sb, list, error } = await open();
  if (error) return { error };
  const wanted = z.array(z.string()).max(1000).safeParse(names);
  if (!wanted.success) return { error: 'Invalid input' };
  return save(sb, mergeOrder(list.map((c) => c.name), wanted.data).map((name) => list.find((c) => c.name === name)!));
}

/** Takes the button away. Its looks stay in the lookbook, without a category. */
export async function deleteLookCategory(fd: FormData): Promise<Result> {
  const { sb, list, error } = await open();
  if (error) return { error };
  const name = String(fd.get('id') ?? '');
  const old = list.find((c) => c.name === name);
  if (!old) return { error: 'This category is gone. Refresh the page.' };
  if (isPeople(name)) return { error: 'Ladies, Gents and Kids are always there' };
  const freed = await sb.from('gallery').update({ tag: '' }).eq('tag', name);
  if (freed.error) return { error: saveProblem(freed.error) };
  const res = await save(sb, list.filter((c) => c !== old));
  if ('ok' in res) await removeUnusedUploads([old.image_url]);
  return res;
}
