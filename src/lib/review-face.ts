import { dicebearUrl, getAvatarInfo, type UserMetadata } from '@/lib/avatar';
import { isSafeImageUrl } from '@/lib/admin/image-url';

// Which picture a public salon review shows. Pure, so it is unit-tested.

/** Who is signed in, as the review form shows them. */
export type ReviewMe = { name: string; photo: string; face: string };

/** A face picked on the profile page that we may publish: random letters, never an email. */
export const FACE_SEED = /^[a-z0-9]{6,40}$/;
/** One of the site's own drawn people (drawn-face.tsx). The letter says which kind:
    w = longer hair, m = short hair, often a beard, n = neither. */
export const FORM_FACE = /^[wmn]-[a-z0-9-]{4,40}$/;

export const newFace = (kind: 'w' | 'm' | 'n' = 'n') => `${kind}-${Math.random().toString(36).slice(2, 10).padEnd(4, '0')}`;
/** The refresh button's next face: longer hair and short hair take turns, so either is
    a tap or two away. Guests choose, as a name does not tell us how someone looks. */
export const nextFace = (face: string) => newFace(face.startsWith('w-') ? 'm' : 'w');

/** Only photos from our own avatars folder or Google. An account's metadata can
    be written by its owner, so any other address is not shown to visitors. */
export function publicPhoto(url: string | null | undefined, supabaseUrl: string | undefined): string {
  if (!url || url.length > 500) return '';
  try {
    const u = new URL(url);
    if (supabaseUrl && u.origin === new URL(supabaseUrl).origin && u.pathname.startsWith('/storage/v1/object/public/avatars/')) return u.href;
    if (u.protocol === 'https:' && u.hostname.endsWith('.googleusercontent.com')) return u.href;
  } catch { /* not an address */ }
  return '';
}

/** The picture on someone's profile: their photo, or the face they picked. A face
    drawn from their email is left out, as its address would give the email away. */
export function profilePicture(meta: UserMetadata | null | undefined, supabaseUrl: string | undefined): { photo: string; face: string } {
  const info = getAvatarInfo(meta, 'guest');
  if (info.choice !== 'dicebear') {
    const photo = publicPhoto(info.src, supabaseUrl);
    if (photo) return { photo, face: '' };
  }
  const seed = meta?.dicebear_seed ?? '';
  return { photo: '', face: FACE_SEED.test(seed) ? seed : '' };
}

/** The picture a linked stylist card takes from someone's profile, or null for the card's own face.
    The card is public, so the same rule: never a face drawn from an email. */
export function cardPicture(meta: UserMetadata | null | undefined, supabaseUrl: string | undefined): string | null {
  const { choice, src } = getAvatarInfo(meta, 'guest');
  if (choice !== 'dicebear' && (isSafeImageUrl(src) || publicPhoto(src, supabaseUrl))) return src;
  const seed = meta?.dicebear_seed ?? '';
  return FACE_SEED.test(seed) ? dicebearUrl(seed) : null;
}
