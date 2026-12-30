import { requireRole } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { LoadError } from '@/components/admin/load-error';
import { SalonReviewsList } from '@/app/admin/(protected)/reviews/salon-reviews-list';
import { getSalonReviewsForModeration } from '@/app/admin/(protected)/reviews/salon-reviews';
import { ReviewsList, type AdminReview } from './reviews-list';
import { AdminTitle } from '@/components/admin/admin-title';
import { getLocale } from '@/app/locale-action';
import { t } from '@/lib/i18n/translations';

type Row = {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
  stylists: { name: string } | null;
};

export default async function AdminReviewsPage() {
  await requireRole(['webdev'], '/admin/reviews');
  const locale = await getLocale();
  const sb = await createClient();
  const { data } = await sb
    .from('stylist_reviews')
    .select('id, customer_name, rating, comment, created_at, stylists(name)')
    .order('created_at', { ascending: false });

  const rows = ((data ?? []) as unknown as Row[]).map((r): AdminReview => ({
    id: r.id,
    stylistName: r.stylists?.name ?? 'Unknown stylist',
    customer_name: r.customer_name,
    rating: r.rating,
    comment: r.comment,
    created_at: r.created_at,
  }));
  const salon = await getSalonReviewsForModeration();
  rows.sort((a, b) => b.created_at.localeCompare(a.created_at));

  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="star" eyebrow="Moderation" title="Reviews" />
      </div>
      <p className="step__hint" style={{ marginTop: '-0.625rem', marginBottom: '1.25rem' }}>
        {t('Deleting a review updates the stylist’s rating.', locale)}
      </p>
      {salon.error ? <LoadError what="salon reviews" error={salon.error} /> : <SalonReviewsList reviews={salon.rows} />}
      <ReviewsList reviews={rows} />
    </div>
  );
}
