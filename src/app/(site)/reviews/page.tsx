import type { Metadata } from 'next';
import { ReviewBoard } from '@/components/site/review-board';
import { Ground } from '@/components/site/scenes/set-pieces';
import { StarCrowd } from '@/components/site/scenes/star-crowd';
import { getPublicSite } from '@/lib/public-site';
import { getGuestReviews } from '@/lib/queries';
import { GOOGLE_LISTING } from '@/lib/salon-locations';

export const metadata: Metadata = {
  title: 'Guest Reviews | Vero Salon, Pasyala & Kaleliya',
  description: 'Read what guests say about Vero Salon in Pasyala and Kaleliya, and rate your own visit.',
  alternates: { canonical: '/reviews' },
};

export default async function ReviewsPage() {
  const [{ items, summaries }, { contact, reviewer }] = await Promise.all([getGuestReviews(300), getPublicSite()]);
  return (
    <div className="vpage vpage--says">
      <div className="home-wrap">
        <ReviewBoard me={reviewer} items={items} summaries={summaries} google={{
          pasyala: { rating: contact.googleRatingPasyala, url: GOOGLE_LISTING.pasyala },
          kaleliya: { rating: contact.googleRatingKaleliya, url: GOOGLE_LISTING.kaleliya },
        }} />
        <StarCrowd />
      </div>
      <div className="vcrowd__line"><Ground /></div>
    </div>
  );
}
