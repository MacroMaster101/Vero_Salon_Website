import type { Metadata } from 'next';
import Link from 'next/link';
import { DayNight } from '@/components/site/day-night';
import { ImgSlot } from '@/components/site/img-slot';
import { getPublicSite } from '@/lib/public-site';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Our Story | Vero Salon, Pasyala',
  description: 'Vero Salon is a welcoming unisex hair and beauty salon in Pasyala and Kaleliya, open daily from 10 AM to midnight.',
};

export default async function AboutPage() {
  const { story, stats, locale } = await getPublicSite();
  const facts = stats.cards.filter((card) => card.value && card.label);
  return (
    <div className="vpage vabout">
      <header className="home-wrap">
        <h1>{t(story.heading, locale)}</h1>
      </header>

      <figure className="vabout__team">
        <ImgSlot src="/images/pages/story-team.webp" alt={t('The Vero Salon team', locale)} priority sizes="100vw" />
      </figure>

      <section className="home-wrap vabout__words">
        <div className="vabout__text">
          {story.paragraphs.map((p, i) => <p key={i}>{t(p, locale)}</p>)}
          {story.sign && <p className="vabout__sign">{t(story.sign, locale).replace(/^—\s*/, '')}</p>}
          <Link className="salon-section-link" href="/stylists">{t('Meet our stylists', locale)}</Link>
        </div>
        <figure className="vabout__tools"><ImgSlot src="/images/pages/story-tools.webp" alt={t('Scissors, a wooden comb, a brush and a folded towel', locale)} sizes="(max-width: 767px) 100vw, 42vw" /></figure>
      </section>

      {facts.length > 0 && (
        <dl className="home-wrap vabout__facts">
          {facts.map((card, i) => <div key={i}><dt>{t(card.label, locale)}</dt><dd>{t(card.value, locale)}</dd></div>)}
        </dl>
      )}

      <section className="home-wrap vabout__hours">
        <div>
          <h2>{t('From morning light to midnight', locale)}</h2>
          <p>{t('We keep the doors open late so you can come after work, after dinner or whenever the day allows. Drag to see the salon change.', locale)}</p>
        </div>
        <DayNight day="/images/visit/interior.webp" night="/images/pages/salon-evening.webp" alt={t('Inside Vero Salon', locale)}
          dayLabel="10 AM" nightLabel={t('Midnight', locale)} label={t('Drag between day and night', locale)} />
        <Link className="home-btn home-btn--ghost" href="/visit">{t('Salons and hours', locale)}</Link>
      </section>
    </div>
  );
}
