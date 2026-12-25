'use server';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/admin';
import { salonReviewSchema, SALON_REVIEW_LIMITS, type SalonReviewInput } from '@/lib/salon-reviews';

type Result = { ok: true } | { ok: false; message: string };

// A one-way hash of the visitor's address, used only to count their recent
// reviews. The raw address is never stored.
async function visitorHash(): Promise<string> {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
  const salt = process.env.REVIEW_HASH_SALT || 'vero-salon-reviews';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

/**
 * Anyone can rate the salon from the home page. The review is saved as
 * pending and appears only after the owner approves it. Spam guards: a hidden
 * field bots fill in, a few reviews per hour and per day from one address, and
 * a cap on how many can wait for approval at once. Connections the owner
 * blocked are quietly ignored.
 */
export async function submitSalonReview(input: SalonReviewInput): Promise<Result> {
  const parsed = salonReviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Please check the form.' };
  const { name, location, rating, comment, website } = parsed.data;

  // A bot filled the hidden field: act as if it worked, but save nothing.
  if (website) return { ok: true };

  const admin = createAdminClient();
  const ip_hash = await visitorHash();
  const since = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

  const [blocked, hour, day, waiting] = await Promise.all([
    admin.from('salon_review_blocks').select('ip_hash', { count: 'exact', head: true }).eq('ip_hash', ip_hash),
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

  const { error } = await admin.from('salon_reviews').insert({ name, location, rating, comment, ip_hash });
  if (error) return { ok: false, message: 'Could not send your review. Please try again.' };
  return { ok: true };
}
