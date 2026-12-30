'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireRole } from '@/lib/supabase/auth';
import { computeRemovedRating } from '@/lib/reviews';

type Result = { ok: true } | { error: string };
const PATH = '/admin/reviews';
const SALON_PATH = '/owner/reviews'; // where the owner goes back to after signing in again

// Delete a review and recompute the stylist's aggregate APP-SIDE (no DB trigger
// on the shared database; reverts to "New" when it was the last review). The
// shared stylist_reviews table has no admin-delete RLS policy, so this runs via
// the service-role client; requireRole is the app-level admin guard.
export async function deleteReview(id: string): Promise<Result> {
  await requireRole(['owner'], PATH);
  const admin = createAdminClient();

  // Read the review's stylist + rating so we can decrement the aggregate.
  const { data: review } = await admin
    .from('stylist_reviews').select('stylist_id, rating').eq('id', id).single();

  const { error } = await admin.from('stylist_reviews').delete().eq('id', id);
  if (error) return { error: saveProblem(error) };

  if (review) {
    const { data: stylist } = await admin.from('stylists')
      .select('rating, rating_count').eq('id', review.stylist_id).single();
    if (stylist) {
      const next = computeRemovedRating(
        { rating: stylist.rating != null ? Number(stylist.rating) : null, rating_count: stylist.rating_count },
        review.rating,
      );
      await admin.from('stylists')
        .update({ rating: next.rating, rating_count: next.rating_count })
        .eq('id', review.stylist_id);
    }
  }

  revalidatePath(PATH);
  return { ok: true };
}

// ── public salon reviews (home page "Rate your visit") ──
// Pending reviews are not readable under RLS, so these run with the
// service-role client behind the owner guard (a web developer passes too).
function refreshSalonReviews() {
  // the waiting count sits in the owner and admin sidebars, so refresh both areas
  revalidatePath('/owner', 'layout');
  revalidatePath('/admin', 'layout');
  revalidatePath('/');
}

export async function approveSalonReview(id: string): Promise<Result> {
  await requireRole(['owner'], SALON_PATH);
  const { error } = await createAdminClient().from('salon_reviews')
    .update({ status: 'approved', approved_at: new Date().toISOString() }).eq('id', id);
  if (error) return { error: saveProblem(error) };
  refreshSalonReviews();
  return { ok: true };
}

// Take a review off the site but keep it (status 'hidden'), or put it back.
export async function hideSalonReview(id: string): Promise<Result> {
  await requireRole(['owner'], SALON_PATH);
  const { error } = await createAdminClient().from('salon_reviews').update({ status: 'hidden' }).eq('id', id);
  if (error) return { error: saveProblem(error) };
  refreshSalonReviews();
  return { ok: true };
}

export async function showSalonReview(id: string): Promise<Result> {
  await requireRole(['owner'], SALON_PATH);
  const { error } = await createAdminClient().from('salon_reviews')
    .update({ status: 'approved', approved_at: new Date().toISOString() }).eq('id', id).eq('status', 'hidden');
  if (error) return { error: saveProblem(error) };
  refreshSalonReviews();
  return { ok: true };
}

// "Verified visit": set by itself for a finished online booking. Walk-in and
// Kaleliya guests have no booking, so the owner can set it for someone they know came.
export async function setSalonReviewVerified(id: string, verified: boolean): Promise<Result> {
  await requireRole(['owner'], SALON_PATH);
  const { error } = await createAdminClient().from('salon_reviews').update({ verified: verified === true }).eq('id', id);
  if (error) return { error: saveProblem(error) };
  refreshSalonReviews();
  return { ok: true };
}

type BlockResult = { ok: true; ids: string[] } | { error: string };

// Find every review sent from the same connection as this one (same one-way
// hash). The hash itself never leaves the server.
async function sameSender(id: string) {
  const admin = createAdminClient();
  const { data: review } = await admin.from('salon_reviews').select('name, ip_hash').eq('id', id).single();
  if (!review) return { error: 'This review no longer exists.' } as const;
  if (!review.ip_hash) return { error: 'This review was added without a device record, so it can’t be blocked. Delete it instead.' } as const;
  const { data: rows } = await admin.from('salon_reviews').select('id').eq('ip_hash', review.ip_hash);
  return { admin, review, ids: (rows ?? []).map((r) => r.id) } as const;
}

// Block: hide everything this sender wrote and quietly ignore new reviews
// from the same connection (see submitSalonReview).
export async function blockSalonReviewer(id: string): Promise<BlockResult> {
  await requireRole(['owner'], SALON_PATH);
  const s = await sameSender(id);
  if ('error' in s) return { error: s.error ?? 'Could not block.' };
  const { error } = await s.admin.from('salon_review_blocks')
    .upsert({ ip_hash: s.review.ip_hash, name: s.review.name }, { onConflict: 'ip_hash' });
  if (error) return { error: saveProblem(error) };
  const { error: hideErr } = await s.admin.from('salon_reviews').update({ status: 'hidden' }).eq('ip_hash', s.review.ip_hash);
  if (hideErr) return { error: saveProblem(hideErr) };
  refreshSalonReviews();
  return { ok: true, ids: s.ids };
}

// Unblock lets new reviews through again; hidden ones stay hidden until shown.
export async function unblockSalonReviewer(id: string): Promise<BlockResult> {
  await requireRole(['owner'], SALON_PATH);
  const s = await sameSender(id);
  if ('error' in s) return { error: s.error ?? 'Could not unblock.' };
  const { error } = await s.admin.from('salon_review_blocks').delete().eq('ip_hash', s.review.ip_hash);
  if (error) return { error: saveProblem(error) };
  refreshSalonReviews();
  return { ok: true, ids: s.ids };
}

export async function deleteSalonReview(id: string): Promise<Result> {
  await requireRole(['owner'], SALON_PATH);
  const { error } = await createAdminClient().from('salon_reviews').delete().eq('id', id);
  if (error) return { error: saveProblem(error) };
  refreshSalonReviews();
  return { ok: true };
}
