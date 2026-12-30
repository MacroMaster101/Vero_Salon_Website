// Public, read-only data fetchers for the marketing site (services, stylists,
// gallery, reviews, business hours). Run with the anon client under RLS.
import { LOOK_CATEGORIES_KEY } from '@/lib/look-categories';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Service, ServiceCategoryRow, Stylist, GalleryItem, BusinessHour } from '@/lib/supabase/types';
import { summariseRatings, type RatingSummary, type ReviewSalon } from '@/lib/salon-reviews';

// A single review row as shown on the homepage testimonials.
export type Review = {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
};

// Robust local fallback datasets for unseeded database setups
const FALLBACK_SERVICES: Service[] = [
  { id: 'd1b9134a-9e1e-4cb2-a72a-6ffebde76b4a', slug: 'gents-cut', name: 'Gents Cut & Style', description: 'Wash, cut & finish.', category: 'hair', price_lkr: 900, duration_min: 60, icon: 'scissors', image_url: null, bookable: true, sort_order: 1, is_active: true },
  { id: 'a5c0b8de-28e4-44df-be9d-5eb270a4421b', slug: 'ladies-cut', name: 'Ladies Cut & Blow-dry', description: 'Cut, wash & styled finish.', category: 'hair', price_lkr: 1500, duration_min: 60, icon: 'scissors', image_url: null, bookable: true, sort_order: 2, is_active: true },
  { id: '7aefbcf4-6fb0-4560-8451-f761bb8a4d2f', slug: 'colour-roots', name: 'Hair Colour (roots)', description: 'Single-shade touch-up.', category: 'hair', price_lkr: 3500, duration_min: 90, icon: 'color', image_url: null, bookable: true, sort_order: 3, is_active: true },
  { id: '3b90f4fa-d07f-4c54-8c81-80e9a1170d10', slug: 'colour-full', name: 'Full Hair Colour', description: 'Root to tip, your shade.', category: 'hair', price_lkr: 6000, duration_min: 120, icon: 'color', image_url: null, bookable: true, sort_order: 4, is_active: true },
  { id: 'c5a3d7d1-e6e2-45e0-8ad4-1c881c1c1f51', slug: 'hair-spa', name: 'Hair Treatment & Spa', description: 'Deep conditioning repair.', category: 'hair', price_lkr: 2500, duration_min: 60, icon: 'beauty', image_url: null, bookable: true, sort_order: 5, is_active: true },
  { id: 'c78b88d8-7967-4fb7-85ef-9689f92945d8', slug: 'kids-cut', name: 'Kids\' Cut (under 12)', description: 'Quick, gentle & patient.', category: 'hair', price_lkr: 600, duration_min: 30, icon: 'scissors', image_url: null, bookable: true, sort_order: 6, is_active: true },
  { id: '24a2a6b2-6014-4361-9c60-8d591b61b58a', slug: 'beard', name: 'Beard Grooming', description: 'Trim, shape & finish.', category: 'grooming', price_lkr: 500, duration_min: 30, icon: 'razor', image_url: null, bookable: true, sort_order: 7, is_active: true },
  { id: 'ea4a07d7-27b3-4f9e-990c-03d3f9b2d8d8', slug: 'facial', name: 'Clean-up & Facial', description: 'Glow facial, him or her.', category: 'beauty', price_lkr: 2500, duration_min: 60, icon: 'beauty', image_url: null, bookable: true, sort_order: 8, is_active: true },
  { id: '96d115e5-7977-4475-ba7e-726071d2b860', slug: 'threading', name: 'Threading (brow / face)', description: 'Quick & precise.', category: 'beauty', price_lkr: 200, duration_min: 30, icon: 'beauty', image_url: null, bookable: true, sort_order: 9, is_active: true },
  { id: 'e685f400-0df2-4752-bf6d-8fb4fa7db38f', slug: 'waxing', name: 'Waxing (full arm)', description: 'Smooth, clean finish.', category: 'beauty', price_lkr: 900, duration_min: 30, icon: 'beauty', image_url: null, bookable: true, sort_order: 10, is_active: true },
  { id: 'be8d2038-f1c5-43fb-9806-25f0a20a4be3', slug: 'mani-pedi', name: 'Manicure & Pedicure', description: 'Hands & feet, together.', category: 'beauty', price_lkr: 2800, duration_min: 90, icon: 'beauty', image_url: null, bookable: true, sort_order: 11, is_active: true },
  { id: '41f71d18-8f8d-4cb0-a548-db5f86e30bde', slug: 'bridal', name: 'Bridal Package', description: 'Hair, make-up & dressing.', category: 'beauty', price_lkr: 15000, duration_min: 180, icon: 'star', image_url: null, bookable: true, sort_order: 12, is_active: true }
];

const FALLBACK_STYLISTS: Stylist[] = [
  { id: '2bc8040d-b4b0-449e-b197-d86c757c9632', slug: 'ruwan', name: 'Ruwan', role: 'Gents Stylist', tags: ['Cuts', 'Colour'], avatar_url: '/images/stylists/ruwan-v2.webp', rating: null, rating_count: 0, sort_order: 1, is_active: true },
  { id: '737ef753-4ff7-44c1-90a6-d24249a46452', slug: 'sanduni', name: 'Sanduni', role: 'Ladies Stylist', tags: ['Cut & style', 'Blow-dry'], avatar_url: '/images/stylists/sanduni-v2.webp', rating: null, rating_count: 0, sort_order: 2, is_active: true },
  { id: 'e90899f5-ccfa-496a-932d-949479b4a49c', slug: 'tharindu', name: 'Tharindu', role: 'Barber', tags: ['Beard', 'Fades'], avatar_url: '/images/stylists/tharindu-v2.webp', rating: null, rating_count: 0, sort_order: 3, is_active: true },
  { id: 'c234a749-e314-4eb7-a720-bdc71ebf1074', slug: 'nadeesha', name: 'Nadeesha', role: 'Beauty Therapist', tags: ['Facials', 'Bridal'], avatar_url: '/images/stylists/nadeesha-v2.webp', rating: null, rating_count: 0, sort_order: 4, is_active: true }
];

const FALLBACK_GALLERY: GalleryItem[] = [
  { id: '7e8d2e8b-b8c7-43cf-bc01-e2be67d26456', title: 'Ladies Colour', tag: 'Colour', category: 'Balayage, roots & full shades', image_url: '/images/pages/look-colour.webp', sort_order: 1, is_active: true },
  { id: '4cfa0d7a-7bd8-498c-8f3b-fa1516e81404', title: 'Gents Fade', tag: 'Gents', category: 'Sharp, blended & clean', image_url: '/images/pages/look-fade.webp', sort_order: 2, is_active: true },
  { id: '2d8f99e3-36c1-4b1f-aa35-649033333333', title: 'Bridal Look', tag: 'Bridal', category: 'Hair, make-up & dressing', image_url: '/images/pages/look-bridal.webp', sort_order: 3, is_active: true },
  { id: '8ba9321e-c0fa-4d1a-a1db-043e7bb0e9b9', title: 'Hair Treatment', tag: 'Hair Spa', category: 'Repair, smooth & shine', image_url: '/images/pages/look-treatment.webp', sort_order: 4, is_active: true },
  { id: 'f0cf0b61-419b-4cd3-8947-0e6fb1bf679e', title: 'Beard Grooming', tag: 'Beard', category: 'Shaped, lined & oiled', image_url: '/images/pages/look-beard.webp', sort_order: 5, is_active: true },
  { id: 'f8adcf91-1fa1-41c3-bb52-f67ebf1d248b', title: 'Facial & Glow', tag: 'Beauty', category: 'Clean-ups & facials', image_url: '/images/pages/look-glow.webp', sort_order: 6, is_active: true }
];

const FALLBACK_HOURS: BusinessHour[] = [
  { day_of_week: 0, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false },
  { day_of_week: 1, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false },
  { day_of_week: 2, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false },
  { day_of_week: 3, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false },
  { day_of_week: 4, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false },
  { day_of_week: 5, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false },
  { day_of_week: 6, open_minute: 360, close_minute: 1440, break_start_minute: 840, break_end_minute: 1080, is_closed: false }
];

/** Id and name of every service, hidden ones too, so an older booking still says
    what it is for. For staff pages, after requireRole. */
export async function getServiceNames(): Promise<{ id: string; name: string }[]> {
  const { data } = await createAdminClient().from('services').select('id,name');
  return data ?? [];
}

export async function getServices() {
  const sb = await createClient();
  const { data } = await sb.from('services').select('*').eq('is_active', true).order('sort_order');
  return data && data.length > 0 ? data : FALLBACK_SERVICES;
}

/** shown when the service_categories table is missing (before migration 0014) or empty */
export const FALLBACK_CATEGORIES: ServiceCategoryRow[] = [
  { slug: 'hair', name: 'Hair & styling', note: 'A fresh look for every age.', image_url: '/images/pages/svc-hair.webp', icon: 'scissors', sort_order: 1, is_active: true, created_at: '' },
  { slug: 'grooming', name: 'Beard & grooming', note: 'Sharp fades and tidy beards.', image_url: '/images/pages/svc-beard.webp', icon: 'user', sort_order: 2, is_active: true, created_at: '' },
  { slug: 'beauty', name: 'Beauty & bridal', note: 'Everyday care to your big day.', image_url: '/images/pages/svc-beauty.webp', icon: 'star', sort_order: 3, is_active: true, created_at: '' },
];

/** every category, in order (admins also see hidden ones) */
export async function getAllServiceCategories(): Promise<ServiceCategoryRow[]> {
  const sb = await createClient();
  const { data, error } = await sb.from('service_categories').select('*').order('sort_order').order('name');
  return !error && data && data.length > 0 ? data : FALLBACK_CATEGORIES;
}

/** the categories visitors can see */
export async function getServiceCategories(): Promise<ServiceCategoryRow[]> {
  return (await getAllServiceCategories()).filter((c) => c.is_active);
}

export async function getBookableServices() {
  const sb = await createClient();
  const { data } = await sb.from('services').select('*').eq('is_active', true).eq('bookable', true).order('sort_order');
  return data && data.length > 0 ? data : FALLBACK_SERVICES.filter((s) => s.bookable);
}

export async function getStylists() {
  const sb = await createClient();
  const { data } = await sb.from('stylists').select('*').eq('is_active', true).order('sort_order');
  return data && data.length > 0 ? data : FALLBACK_STYLISTS;
}

export async function getGallery() {
  const sb = await createClient();
  const { data, error } = await sb.from('gallery').select('*').eq('is_active', true).order('sort_order');
  // no looks left is the salon's choice; the built-in ones are only for when the database cannot be read
  return error || !data ? FALLBACK_GALLERY : data;
}

export async function getBusinessHours() {
  const sb = await createClient();
  const { data } = await sb.from('business_hours').select('*').order('day_of_week');
  return data && data.length > 0 ? data : FALLBACK_HOURS;
}

// A safe email contains no PostgREST filter metacharacters or ilike wildcards.
// The email comes from the verified auth session, but we still refuse to
// interpolate anything that could break out of the .or() clause (defense in
// depth against filter injection) — comma/paren are PostgREST separators,
// %/_ are ilike wildcards, : guards against operator tokens.
function isSafeEmailForFilter(email: string): boolean {
  return /^[^,()%_:\s]+@[^,()%_:\s]+$/.test(email);
}

// Builds a PostgREST `.or()` filter string for a user's booking history:
// their own (user_id) plus legacy guest bookings matching their verified email.
export function historyOrFilter(userId: string, email: string | null): string {
  const own = `user_id.eq.${userId}`;
  if (!email || !isSafeEmailForFilter(email)) return own;
  return `${own},and(user_id.is.null,customer_email.ilike.${email.toLowerCase()})`;
}

export async function getMyBookings(userId: string, email: string | null) {
  const sb = await createClient();
  const { data } = await sb
    .from('bookings')
    .select('id, reference, starts_at, ends_at, status, customer_name, service_id, service_ids, stylist_id')
    .or(historyOrFilter(userId, email))
    .order('starts_at', { ascending: false });
  return data ?? [];
}

export type ReviewWithStylist = Review & { stylist_name: string; booked: boolean };

// Recent comment-bearing reviews across all stylists, for the homepage
// testimonials section. Empty comments are excluded so cards always have text.
export async function getRecentReviews(limit = 12): Promise<ReviewWithStylist[]> {
  const sb = await createClient();
  const { data, error } = await sb
    .from('stylist_reviews')
    .select('id, customer_name, rating, comment, created_at, booking_id, stylists(name)')
    .not('comment', 'is', null)
    .neq('comment', '')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return data.map((r) => {
    const rel = (r as { stylists?: { name?: string } | { name?: string }[] }).stylists;
    const stylist_name = Array.isArray(rel) ? (rel[0]?.name ?? '') : (rel?.name ?? '');
    return {
      id: r.id, customer_name: r.customer_name, rating: r.rating,
      comment: r.comment, created_at: r.created_at,
      stylist_name, booked: r.booking_id !== null,
    } as ReviewWithStylist;
  });
}

export type GuestReview = { id: string; name: string; rating: number; comment: string; created_at: string; stylist_name: string; location: ReviewSalon; photo: string; face: string; verified: boolean };
type SalonRow = { id: string; name: string; rating: number; comment: string; location: ReviewSalon; created_at: string; photo_url?: string; face?: string; verified?: boolean };
export type GuestSummaries = Record<'all' | ReviewSalon, RatingSummary>;

// Everything the home page's guest-reviews section shows: approved public
// salon reviews and customers' stylist reviews that have words, newest first,
// plus star summaries across every rating on the site (with or without words),
// for both salons together and each one. Stylist reviews come from online
// bookings, which are Pasyala only, so they count as Pasyala.
export async function getGuestReviews(limit = 40): Promise<{ items: GuestReview[]; summaries: GuestSummaries }> {
  const sb = await createClient();
  const written = (columns: string) => sb.from('salon_reviews').select(columns)
    .eq('status', 'approved').neq('comment', '').order('created_at', { ascending: false }).limit(limit)
    .overrideTypes<SalonRow[], { merge: false }>();
  const [salon, stylist, salonStars, stylistStars] = await Promise.all([
    written('id, name, rating, comment, location, created_at, photo_url, face, verified')
      // before migration 0032 the picture columns are not there yet
      .then((res) => (res.error ? written('id, name, rating, comment, location, created_at') : res)),
    getRecentReviews(limit),
    sb.from('salon_reviews').select('rating, location').eq('status', 'approved').limit(5000),
    sb.from('stylist_reviews').select('rating').limit(5000),
  ]);
  const items: GuestReview[] = [
    ...(salon.data ?? []).map((r) => ({ id: `s-${r.id}`, name: r.name, rating: r.rating, comment: r.comment, created_at: r.created_at, stylist_name: '', location: r.location, photo: r.photo_url ?? '', face: r.face || `n-${r.id}`, verified: r.verified ?? false })),
    ...stylist.map((r) => ({ id: `t-${r.id}`, name: r.customer_name, rating: r.rating, comment: r.comment, created_at: r.created_at, stylist_name: r.stylist_name, location: 'pasyala' as const, photo: '', face: `n-${r.id}`, verified: r.booked })),
  ].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
  const stars = [
    ...(salonStars.data ?? []),
    ...(stylistStars.data ?? []).map((r) => ({ rating: r.rating, location: 'pasyala' as const })),
  ];
  return {
    items,
    summaries: {
      all: summariseRatings(stars.map((r) => r.rating)),
      pasyala: summariseRatings(stars.filter((r) => r.location === 'pasyala').map((r) => r.rating)),
      kaleliya: summariseRatings(stars.filter((r) => r.location === 'kaleliya').map((r) => r.rating)),
    },
  };
}

/** The saved lookbook categories, for lookCategories(). */
export async function getStoredLookCategories(): Promise<unknown> {
  const sb = await createClient();
  const { data } = await sb.from('site_content').select('value').eq('key', LOOK_CATEGORIES_KEY).maybeSingle();
  return data?.value;
}
