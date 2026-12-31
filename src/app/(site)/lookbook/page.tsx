import type { Metadata } from 'next';
import { LookRunway } from '@/components/site/scenes/look-runway';
import Link from 'next/link';
import { BookButton } from '@/components/site/book-button';
import { LookWall } from '@/components/site/look-wall';
import { getPublicSite } from '@/lib/public-site';
import { getStoredLookCategories } from '@/lib/queries';
import { lookCategories } from '@/lib/look-categories';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'The Lookbook | Vero Salon, Pasyala',
  description: 'Cuts, colour, beard grooming, bridal looks and beauty care from the Vero Salon lookbook.',
  alternates: { canonical: '/lookbook' },
};

export default async function LookbookPage() {
  const [{ gallery, locale }, stored] = await Promise.all([getPublicSite(), getStoredLookCategories()]);
  return <>
    <div className="vpage home-wrap">
      <LookWall items={gallery} categories={lookCategories(stored, gallery)} locale={locale}>
        <h1>{t('Find your next look', locale)}</h1>
        <p>{t('Tap a photo to see it larger.', locale)}</p>
      </LookWall>
      <section className="vstrip">
        <div><h2>{t('Seen one you like?', locale)}</h2><p>{t('Show it to your stylist, or bring a photo of your own. We will talk through what suits you.', locale)}</p></div>
        <div className="vstrip__go"><BookButton>{t('Book a visit', locale)}</BookButton><Link className="home-btn home-btn--ghost" href="/services">{t('See prices', locale)}</Link></div>
      </section>
    </div>
    <LookRunway />
  </>;
}
