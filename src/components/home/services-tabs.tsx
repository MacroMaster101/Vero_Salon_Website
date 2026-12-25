import { money } from '@/lib/format';
import { t } from '@/lib/i18n/translations';
import type { Service, ServiceCategoryRow } from '@/lib/supabase/types';
import { ServiceRing } from '@/components/home/service-ring';

/* Home page "Services & pricing": a short teaser, one card per main
   category (photo, name, its note, starting price) on a turning ring
   (service-ring.tsx). The full list with every
   service lives on /services. Names and notes come from the categories in
   Admin; the starting price is the cheapest active service in each. Styles:
   services-menu.css. */
const TEASER = [
  { slug: 'hair', image: '/images/generated/barber-craft.webp', focus: '50% 58%' },
  { slug: 'packages', image: '/images/pages/svc-packages.webp', focus: '62% 45%' },
  { slug: 'beauty', image: '/images/pages/svc-facial.webp', focus: '58% 45%' },
];

export function ServicePreview({ services, categories, locale }: { services: Service[]; categories: ServiceCategoryRow[]; locale: string }) {
  const cards = TEASER.flatMap(item => {
    const category = categories.find(c => c.slug === item.slug && c.is_active);
    const inCategory = services.filter(s => s.category === item.slug && s.is_active);
    if (!category || !inCategory.length) return [];
    return [{ ...item, name: category.name, note: category.note, from: Math.min(...inCategory.map(s => s.price_lkr)) }];
  });
  return <ServiceRing label={t('Services & pricing', locale)} cards={cards.map(card => ({
    slug: card.slug, image: card.image, focus: card.focus,
    name: t(card.name, locale), note: card.note ? t(card.note, locale) : null,
    from: t('From {price}', locale).replace('{price}', money(card.from)),
  }))} />;
}
