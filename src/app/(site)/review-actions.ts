'use server';
import { createHash, createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/admin';
import { env } from '@/lib/env';
import { getUser } from '@/lib/supabase/auth';
import { newFace, profilePicture } from '@/lib/review-face';
import { salonReviewSchema, SALON_REVIEW_LIMITS, type ReviewSalon, type SalonReviewInput } from '@/lib/salon-reviews';

type Result = { ok: true } | { ok: false; message: string };

// A one-way hash of the visitor's address, used only to count their recent
// reviews. The raw address is never stored.
// `old`: as it was made before 2026-12-30, only to keep the owner's older blocks working.
async function visitorHash(): Promise<{ ip_hash: string; old: string }> {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
  // a salt that is written in the code would let anyone turn the hashes back into addresses
  const secret = process.env.REVIEW_HASH_SALT || env.serviceRoleKey;
  return {
    ip_hash: createHmac('sha256', secret).update(`review:${ip}`).digest('hex'),
    old: createHash('sha256').update(`${process.env.REVIEW_HASH_SALT || 'vero-salon-reviews'}:${ip}`).digest('hex'),
  };
}

/** A finished booking of theirs at this salon. Online booking is Pasyala only. */
async function hasVisited(admin: ReturnType<typeof createAdminClient>, userId: string, location: ReviewSalon): Promise<boolean> {
  if (location !== 'pasyala') return false;
  const { count } = await admin.from('bookings').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'completed');
  return (count ?? 0) > 0;
}

/**
 * Anyone can rate the salon, signed in or not. Someone signed in gets their
 * profile picture (read here, never from the form), and "verified visit" after a
 * finished booking at that salon. The review is saved as
 * pending and appears only after the owner approves it. Spam guards: a hidden
 * field bots fill in, a few reviews per hour and per day from one address, and
 * a cap on how many can wait for approval at once. Connections the owner
 * blocked are quietly ignored.
 */
export async function submitSalonReview(input: SalonReviewInput): Promise<Result> {
  const parsed = salonReviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Please check the form.' };
  const { name, location, rating, comment, website, face } = parsed.data;

  // A bot filled the hidden field: act as if it worked, but save nothing.
  if (website) return { ok: true };

  const admin = createAdminClient();
  const { ip_hash, old } = await visitorHash();
  const since = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

  const [blocked, hour, day, waiting] = await Promise.all([
    admin.from('salon_review_blocks').select('ip_hash', { count: 'exact', head: true }).in('ip_hash', [ip_hash, old]),
    admin.from('salon_reviews').select('id', { count: 'exact', head: true }).eq('ip_hash', ip_hash).gte('created_at', since(1)),
    admin.from('salon_reviews').select('id', { count: 'exact', head: true }).eq('ip_hash', ip_hash).gte('created_at', since(24)),
    admin.from('salon_reviews').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);
  // The owner blocked this connection: act as if it worked, but save nothing.
  if ((blocked.count ?? 0) > 0) return { ok: true };
  if ((hour.count ?? 0) >= SALON_REVIEW_LIMITS.perHour || (day.count ?? 0) >= SALON_REVIEW_LIMITS.perDay) {
    return { ok: false, message: 'Thanks, we already have your reviews for today. Please try again later.' };
  }
  if ((waiting.count ?? 0) >= 200) {
    return { ok: false, message: 'We can’t take new reviews right now. Please try again later.' };
  }

  const user = await getUser();
  const mine = user ? profilePicture(user.user_metadata, process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
  const review = { name, location, rating, comment, ip_hash };
  let { error } = await admin.from('salon_reviews').insert({
    ...review, user_id: user?.id ?? null, photo_url: mine?.photo ?? '', face: mine?.face || face || newFace(),
    verified: user ? await hasVisited(admin, user.id, location) : false,
  });
  // before migration 0032 the picture columns are not there yet: save the review without them
  if (error?.code === 'PGRST204' || error?.code === '42703') ({ error } = await admin.from('salon_reviews').insert(review));
  if (error) return { ok: false, message: 'Could not send your review. Please try again.' };
  return { ok: true };
}
