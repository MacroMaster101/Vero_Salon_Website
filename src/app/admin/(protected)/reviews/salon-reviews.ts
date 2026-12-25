import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import type { SalonReviewRow } from './salon-reviews-list';

/** Public salon reviews for the moderation pages, waiting ones first. Call only after a role guard. */
// The ip_hash stays on the server: the page only gets whether the sender is
// blocked and whether they can be (old rows without a hash can't).
export async function getSalonReviewsForModeration(): Promise<{ rows: SalonReviewRow[]; error: { message: string } | null }> {
  const admin = createAdminClient();
  const [{ data, error }, { data: blocks, error: blocksError }] = await Promise.all([
    admin.from('salon_reviews')
      .select('id, name, rating, comment, location, status, created_at, ip_hash')
      .order('created_at', { ascending: false }).limit(300),
    admin.from('salon_review_blocks').select('ip_hash'),
  ]);
  const blocked = new Set((blocks ?? []).map((b) => b.ip_hash));
  const rows = (data ?? [])
    .map(({ ip_hash, ...r }) => ({ ...r, canBlock: ip_hash !== '', blocked: ip_hash !== '' && blocked.has(ip_hash) }))
    .sort((a, b) => (a.status === b.status ? 0 : a.status === 'pending' ? -1 : b.status === 'pending' ? 1 : 0));
  return { rows, error: error ?? blocksError };
}

/** How many home-page reviews are waiting for approval. Call only after a role guard. */
export async function countWaitingSalonReviews(): Promise<number> {
  const { count } = await createAdminClient().from('salon_reviews')
    .select('id', { count: 'exact', head: true }).eq('status', 'pending');
  return count ?? 0;
}
