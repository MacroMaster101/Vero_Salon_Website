import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import type { SalonReviewRow } from './salon-reviews-list';

type Stored = Pick<SalonReviewRow, 'id' | 'name' | 'rating' | 'comment' | 'location' | 'status' | 'created_at'>
  & { ip_hash: string; user_id?: string | null; face?: string; photo_url?: string; verified?: boolean };

/** Public salon reviews for the moderation pages, waiting ones first. Call only after a role guard. */
// The ip_hash stays on the server: the page only gets whether the sender is
// blocked and whether they can be (old rows without a hash can't).
export async function getSalonReviewsForModeration(): Promise<{ rows: SalonReviewRow[]; error: { message: string } | null }> {
  const admin = createAdminClient();
  const list = (columns: string) => admin.from('salon_reviews').select(columns)
    .order('created_at', { ascending: false }).limit(300).overrideTypes<Stored[], { merge: false }>();
  const [{ data, error }, { data: blocks, error: blocksError }] = await Promise.all([
    list('id, name, rating, comment, location, status, created_at, ip_hash, user_id, face, photo_url, verified')
      // before migration 0032 the picture columns are not there yet
      .then((res) => (res.error ? list('id, name, rating, comment, location, status, created_at, ip_hash') : res)),
    admin.from('salon_review_blocks').select('ip_hash'),
  ]);
  const blocked = new Set((blocks ?? []).map((b) => b.ip_hash));
  const rows = (data ?? [])
    .map(({ ip_hash, user_id, face, photo_url, verified, ...r }) => ({
      ...r, face: face || `n-${r.id}`, photo: photo_url ?? '', verified: !!verified, signedIn: !!user_id,
      canBlock: ip_hash !== '', blocked: ip_hash !== '' && blocked.has(ip_hash),
    }))
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'pending' ? -1 : b.status === 'pending' ? 1 : 0));
  return { rows, error: error ?? blocksError };
}

/** How many home-page reviews are waiting for approval. Call only after a role guard. */
export async function countWaitingSalonReviews(): Promise<number> {
  const { count } = await createAdminClient().from('salon_reviews')
    .select('id', { count: 'exact', head: true }).eq('status', 'pending');
  return count ?? 0;
}
