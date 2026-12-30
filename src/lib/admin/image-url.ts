// Image URLs the admin forms may store: a site-relative path (/images/...)
// or a public object in our Supabase storage. Anything else (javascript:,
// data:, other hosts) is rejected — next/image would refuse it anyway.
const PUBLIC = '/storage/v1/object/public/';

/** The local Supabase of `npm run dev`, which is http on this computer. */
function isLocalStorage(u: URL): boolean {
  return process.env.NODE_ENV !== 'production' && u.hostname === '127.0.0.1' && u.origin === process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function isSafeImageUrl(v: string): boolean {
  if (v.startsWith('/') && !v.startsWith('//')) return !/[\s\\]/.test(v);
  try {
    const u = new URL(v);
    return ((u.protocol === 'https:' && u.hostname.endsWith('.supabase.co')) || isLocalStorage(u)) && u.pathname.startsWith(PUBLIC);
  } catch {
    return false;
  }
}

/** The storage key of a file uploaded in the admin (uploadImage, createVideoUpload), or null for anything else. */
export function uploadKey(link: string): string | null {
  try {
    const u = new URL(link);
    if (u.origin !== new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').origin) return null;
    return /^\/storage\/v1\/object\/public\/media\/(uploads\/(?:videos\/)?\d+-[a-z0-9]+\.[a-z0-9]+)$/.exec(u.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}
