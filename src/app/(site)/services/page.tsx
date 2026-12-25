import type { Metadata } from 'next';
import { PriceList } from '@/components/site/price-list';
import { getPublicSite } from '@/lib/public-site';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Services & Pricing | Vero Salon, Pasyala',
  description: 'Every hair, beard, colour and beauty service at Vero Salon with its price and time. Book online or just walk in.',
};

export default async function ServicesPage() {
  const { services, categories, locale, contact } = await getPublicSite();
  return (
    <div className="vpage home-wrap">
      <header className="vpage__head vpage__head--split">
        <h1>{t('Services and prices', locale)}</h1>
        <p>{t('Add up your visit and book it online, or just walk in. Pay at the salon afterwards.', locale)}</p>
      </header>
      <PriceList services={services} categories={categories} phone={contact.phonePrimary} locale={locale} />
      <p className="vpage__fine">{t('Prices in LKR. Your stylist will confirm the final quote before starting.', locale)}</p>
    </div>
  );
}
