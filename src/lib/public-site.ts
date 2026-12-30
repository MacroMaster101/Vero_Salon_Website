import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { getBookableServices, getStylists, getGallery, getRecentReviews, getBusinessHours, getServiceCategories } from '@/lib/queries';
import { getSiteContent } from '@/lib/content/get';
import { getProfile } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { profilePicture, type ReviewMe } from '@/lib/review-face';

/** A request-local snapshot shared by each public page and its booking/account shell. */
export const getPublicSite = cache(async () => {
  const [services, categories, stylists, gallery, reviews, hours, hero, story, stats, contact, profile, cookieStore, sb] = await Promise.all([
    getBookableServices(), getServiceCategories(), getStylists(), getGallery(), getRecentReviews(), getBusinessHours(),
    getSiteContent('hero'), getSiteContent('story'), getSiteContent('stats'), getSiteContent('contact'),
    getProfile(), cookies(), createClient(),
  ]);
  const user = profile ? (await sb.auth.getUser()).data.user : null; // no profile: signed out, or kept out for now
  const locale = cookieStore.get('locale')?.value === 'si' ? 'si' : 'en';
  // how the review form shows whoever is signed in
  const reviewer: ReviewMe | null = user ? { name: profile?.fullName ?? '', ...profilePicture(user.user_metadata, process.env.NEXT_PUBLIC_SUPABASE_URL) } : null;
  return {
    reviewer, services, categories, stylists, gallery, reviews, hours, hero, story, stats, contact, profile, locale,
    userMetadata: user?.user_metadata ?? null,
  };
});
