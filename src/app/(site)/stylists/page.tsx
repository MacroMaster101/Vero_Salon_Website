import type { Metadata } from 'next';
import { TeamRoster } from '@/components/site/team-roster';
import { Icon } from '@/components/ui/icon';
import { getPublicSite } from '@/lib/public-site';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Our Stylists | Vero Salon, Pasyala & Kaleliya',
  description: 'Meet the Vero Salon team: what each stylist does best, which salon they work at and how to see them.',
};

export default async function StylistsPage() {
  const { stylists, locale, contact } = await getPublicSite();
  return (
    <div className="vpage home-wrap">
      <h1 className="vteam__title">{t('Who would you like to see?', locale)}</h1>
      <TeamRoster stylists={stylists} locale={locale} />
      <p className="vteam__help">{t('Not sure who to choose?', locale)} {t('Tell us the look and we will match you.', locale)} <a href={`tel:${contact.phonePrimary.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{contact.phonePrimary}</a></p>
    </div>
  );
}
