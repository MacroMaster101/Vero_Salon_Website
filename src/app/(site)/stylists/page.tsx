import type { Metadata } from 'next';
import { TeamPop } from '@/components/site/scenes/team-pop';
import { TeamRoster } from '@/components/site/team-roster';
import { getPublicSite } from '@/lib/public-site';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Our Stylists | Vero Salon, Pasyala & Kaleliya',
  description: 'Meet the Vero Salon team: what each stylist does best, which salon they work at and how to see them.',
  alternates: { canonical: '/stylists' },
};

export default async function StylistsPage() {
  const { stylists, locale } = await getPublicSite();
  return <>
    <div className="vpage vpage--team home-wrap">
      <TeamRoster stylists={stylists} locale={locale} title={<h1>{t('Who would you like to see?', locale)}</h1>} />
    </div>
    <TeamPop />
  </>;
}
