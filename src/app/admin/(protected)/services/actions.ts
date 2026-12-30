'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { serviceInputSchema, categoryInputSchema, slugify } from '@/lib/admin/service-schema';
import { uniqueSlug } from '@/lib/staff/invite-rules';
import { nextPlace } from '@/lib/admin/next-place';
import { removeUnusedUploads } from '@/lib/admin/unused-uploads';

type Result = { ok: true } | { error: string };

const PATH = '/admin/services';

function parse(formData: FormData) {
  return serviceInputSchema.safeParse({
    name: formData.get('name') ?? '',
    slug: formData.get('slug') ?? '',
    description: formData.get('description') ?? '',
    category: formData.get('category') ?? 'hair',
    price_lkr: formData.get('price_lkr') ?? '0',
    duration_min: formData.get('duration_min') ?? '1',
    icon: formData.get('icon') ?? 'scissors',
    image_url: formData.get('image_url') ?? '',
    bookable: formData.get('bookable') ? 'true' : '',
    is_active: formData.get('is_active') ? 'true' : '',
  });
}

function revalidate() {
  revalidatePath(PATH);
  revalidatePath('/owner/services');
  revalidatePath('/services');
  revalidatePath('/');
}

/** Postgres "undefined_column" — image_url exists in the schema/types but the
 *  0006 migration may not be applied yet. Strip it and retry so admin service
 *  edits keep working before the migration runs. */
function isMissingImageColumn(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === '42703' || /image_url/.test(error.message ?? '');
}

/** The slug the web dev typed. The owner's forms have none: it is made from the name once and then kept. */
const typedSlug = (role: string, fd: FormData) => (role === 'webdev' ? slugify(String(fd.get('slug') ?? '')) : '');
const slugTaken = (e: { code?: string; message?: string }) => e.code === '23505' && /slug|pkey/.test(e.message ?? '');

export async function createService(formData: FormData): Promise<Result> {
  const { role } = await requireRole(['owner'], PATH);
  const parsed = parse(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  const sort_order = await nextPlace(sb, 'services');
  const { data: all } = await sb.from('services').select('slug');
  const slug = typedSlug(role, formData) || uniqueSlug(slugify(parsed.data.name) || 'service', (all ?? []).map((x) => x.slug));
  let { error } = await sb.from('services').insert({ ...parsed.data, slug, sort_order });
  if (error && isMissingImageColumn(error)) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { image_url: _image_url, ...rest } = parsed.data;
    ({ error } = await sb.from('services').insert({ ...rest, slug, sort_order }));
  }
  if (error && slugTaken(error)) return { error: 'That slug is already used.' };
  if (error) return { error: saveProblem(error) };
  revalidate();
  return { ok: true };
}

export async function updateService(formData: FormData): Promise<Result> {
  const { role } = await requireRole(['owner'], PATH);
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing service id' };
  const parsed = parse(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const sb = await createClient();
  const { data: old } = await sb.from('services').select('image_url').eq('id', id).maybeSingle();
  // the icon has no field, so what is stored stays
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { icon: _icon, slug: _slug, ...fields } = parsed.data;
  const slug = typedSlug(role, formData); // blank: it stays
  const changes = { ...fields, ...(slug ? { slug } : {}) };
  let { error } = await sb.from('services').update(changes).eq('id', id);
  if (error && isMissingImageColumn(error)) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { image_url: _image_url, ...rest } = changes;
    ({ error } = await sb.from('services').update(rest).eq('id', id));
  }
  if (error && slugTaken(error)) return { error: 'That slug is already used.' };
  if (error) return { error: saveProblem(error) };
  await removeUnusedUploads([old?.image_url]);
  revalidate();
  return { ok: true };
}

export async function deleteService(formData: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const id = String(formData.get('id') ?? '');
  if (!id) return { error: 'Missing service id' };
  const sb = await createClient();
  const { data: old, error } = await sb.from('services').delete().eq('id', id).select('image_url');
  if (error?.code === '23503') return { error: 'This service has bookings, so it stays. Turn off "Show on the website" to hide it.' };
  if (error) return { error: saveProblem(error) };
  await removeUnusedUploads((old ?? []).map((s) => s.image_url));
  revalidate();
  return { ok: true };
}

// ── categories ─────────────────────────────────────────────────

function parseCategory(formData: FormData) {
  return categoryInputSchema.safeParse({
    name: formData.get('name') ?? '',
    slug: formData.get('slug') ?? '',
    note: formData.get('note') ?? '',
    icon: formData.get('icon') ?? 'scissors',
    image_url: formData.get('image_url') ?? '',
    is_active: formData.get('is_active') ? 'true' : '',
  });
}

/** Postgres "undefined_table" — migration 0014 has not been applied yet */
function categoryError(error: { code?: string; message?: string }): string {
  if (error.code === '42P01' || (/service_categories/.test(error.message ?? '') && /does not exist|schema cache/.test(error.message ?? ''))) {
    return 'Categories are not set up in the database yet (migration 0014).';
  }
  if (error.code === '23505') return 'A category with that name or slug already exists.';
  if (error.code === '23503') return 'This category still has services. Move or delete them first.';
  return error.message ?? 'Something went wrong';
}

export async function createCategory(formData: FormData): Promise<Result> {
  const { role } = await requireRole(['owner'], PATH);
  const parsed = parseCategory(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  const { image_url, ...rest } = parsed.data;
  const sb = await createClient();
  let slug = typedSlug(role, formData) || slugify(parsed.data.name);
  if (!slug) { // a name with no English letters
    const { data: all } = await sb.from('service_categories').select('slug');
    slug = uniqueSlug('category', (all ?? []).map((x) => x.slug));
  }
  const { error } = await sb.from('service_categories').insert({ ...rest, slug, image_url: image_url || null, sort_order: await nextPlace(sb, 'service_categories') });
  if (error) return { error: categoryError(error) };
  revalidate();
  return { ok: true };
}

export async function updateCategory(formData: FormData): Promise<Result> {
  const { role } = await requireRole(['owner'], PATH);
  const was = String(formData.get('was') ?? '');
  if (!was) return { error: 'Missing category' };
  const parsed = parseCategory(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  // the slug is the link from each service: it stays unless the web dev types another (the services follow it, 0014)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { slug: _slug, image_url, ...rest } = parsed.data;
  const sb = await createClient();
  const { data: old } = await sb.from('service_categories').select('image_url').eq('slug', was).maybeSingle();
  const { error } = await sb.from('service_categories').update({ ...rest, slug: typedSlug(role, formData) || was, image_url: image_url || null }).eq('slug', was);
  if (error) return { error: categoryError(error) };
  await removeUnusedUploads([old?.image_url]);
  revalidate();
  return { ok: true };
}

export async function deleteCategory(formData: FormData): Promise<Result> {
  await requireRole(['owner'], PATH);
  const slug = String(formData.get('slug') ?? '');
  if (!slug) return { error: 'Missing category' };
  const sb = await createClient();
  const { count } = await sb.from('services').select('id', { count: 'exact', head: true }).eq('category', slug);
  if (count) return { error: 'This category still has services. Move or delete them first.' };
  const { data: old, error } = await sb.from('service_categories').delete().eq('slug', slug).select('image_url');
  if (error) return { error: categoryError(error) };
  await removeUnusedUploads((old ?? []).map((c) => c.image_url));
  revalidate();
  return { ok: true };
}
