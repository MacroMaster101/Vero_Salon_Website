// Admin image upload to Supabase Storage (gallery/service/stylist photos). Uses
// the service-role client and self-guards with requireRole(['owner']).
'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireRole } from '@/lib/supabase/auth';
import { MAX_PHOTO_BYTES } from '@/lib/shrink-photo';

// MIME → extension. The storage key is built from the validated file.type, never
// from file.name: a client-supplied filename can smuggle path segments into the
// key and, since this uploads as service role, place the object outside the
// intended prefix. Mirrors account/avatar-actions.ts.
const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};
const ALLOWED = Object.keys(EXT_BY_TYPE);

type UploadResult = { url: string } | { error: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireRole(['owner'], '/admin');
  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: 'No file selected' };
  if (!ALLOWED.includes(file.type)) return { error: 'Use a JPG, PNG, WEBP, AVIF or GIF image' };
  if (file.size > MAX_PHOTO_BYTES) return { error: 'Image must be under 4 MB' };

  const ext = EXT_BY_TYPE[file.type];
  const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const sb = createAdminClient();
  const { error } = await sb.storage.from('media').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { error: saveProblem(error) };

  const { data } = sb.storage.from('media').getPublicUrl(path);
  return { url: data.publicUrl };
}

// Lookbook videos are too big to pass through a server action (Vercel caps a
// request body at 4.5 MB), so the browser uploads them straight to storage
// with a one-time signed link made here. Same key rules as uploadImage.
const VIDEO_EXT: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB, the storage file limit

type VideoUploadTicket = { path: string; token: string; url: string } | { error: string };

export async function createVideoUpload(type: string, size: number): Promise<VideoUploadTicket> {
  await requireRole(['owner'], '/admin');
  const ext = VIDEO_EXT[type];
  if (!ext) return { error: 'Use an MP4, WEBM or MOV video' };
  if (!(size > 0) || size > MAX_VIDEO_BYTES) return { error: 'Video must be under 50 MB' };
  const path = `uploads/videos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const sb = createAdminClient();
  const { data, error } = await sb.storage.from('media').createSignedUploadUrl(path);
  if (error || !data) return { error: error?.message ?? 'Could not start the upload' };
  return { path: data.path, token: data.token, url: sb.storage.from('media').getPublicUrl(path).data.publicUrl };
}
