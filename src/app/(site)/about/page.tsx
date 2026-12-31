import type { Metadata } from 'next';
import { StoryYears } from '@/components/site/scenes/story-years';
import Link from 'next/link';
import { DayStory, type DayMoment } from '@/components/site/day-story';
import { ImgSlot } from '@/components/site/img-slot';
import { getPublicSite } from '@/lib/public-site';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Our Story | Vero Salon, Pasyala',
  description: 'Vero Salon is a welcoming unisex hair and beauty salon in Pasyala and Kaleliya, open daily from 10 AM to midnight.',
  alternates: { canonical: '/about' },
};

// one day at the salon, from opening to midnight
const DAY: DayMoment[] = [
  { at: 10, time: '10 AM', title: 'The doors open', text: 'Come in, any day of the week. Walk in, or book a time before you come.', photo: '/images/pages/lapse-10.webp', alt: 'A stylist welcoming guests at the open door in the morning' },
  { at: 13, time: '1 PM', title: 'A warm hello', text: 'First time here? Tell us what you have in mind and we help you choose.', photo: '/images/pages/lapse-13.webp', alt: 'A stylist greeting a mother and her daughter' },
  { at: 16, time: '4 PM', title: 'Family time', text: 'Mothers, fathers and children come together. Everyone finds a chair here.', photo: '/images/pages/lapse-16.webp', alt: 'A boy having his hair cut beside his mother' },
  { at: 19, time: '7 PM', title: 'After work', text: 'A fresh beard or a new style. The day gets lighter from here.', photo: '/images/pages/lapse-19.webp', alt: 'Guests having a beard trimmed and long hair styled in the evening' },
  { at: 22, time: '10 PM', title: 'Time to unwind', text: 'A head massage and a quiet chair. No need to hurry home.', photo: '/images/pages/lapse-22.webp', alt: 'A guest enjoying a head massage at night' },
  { at: 24, time: '12 AM', title: 'See you again soon', text: 'The day ends with a new look and a wave at the door.', photo: '/images/pages/lapse-24.webp', alt: 'Stylists waving goodbye to a guest at midnight' },
];

export default async function AboutPage() {
  const { story, stats, stylists, locale } = await getPublicSite();
  const facts = stats.cards.filter((card) => card.value && card.label);
  const [first, ...rest] = story.paragraphs.filter((p) => p.trim());
  const faces = stylists.filter((s) => s.avatar_url).slice(0, 5);
  return <>
    <div className="vpage vabout">
      <header className="vabout__hero">
        <div className="vabout__team"><ImgSlot src="/images/pages/story-team.webp" alt={t('The Vero Salon team', locale)} priority sizes="(max-width: 1199px) 170vw, 105vw" /></div>
        <div className="vabout__title">
          <h1>{t(story.heading, locale)}</h1>
          {first && <p>{t(first, locale)}</p>}
        </div>
      </header>

      <section className="home-wrap vabout__words">
        {rest.length > 0 && (
          <div className="vabout__text">
            {/* each word lights up as it is scrolled to */}
            {rest.map((p, i) => <p key={i}>{t(p, locale).split(/\s+/).map((word, k) => <span key={k}><span>{word}</span>{' '}</span>)}</p>)}
            {story.sign && <p className="vabout__sign">{t(story.sign, locale).replace(/^—\s*/, '')}</p>}
          </div>
        )}
        {facts.length > 0 && (
          <dl className="vabout__facts">
            {facts.map((card, i) => <div key={i}><dt>{t(card.label, locale)}</dt><dd>{t(card.value, locale)}</dd></div>)}
          </dl>
        )}
      </section>

      <DayStory heading={t('A day at Vero', locale)} label={t('Times of the day', locale)} sinhala={locale === 'si'}
        moments={DAY.map((m) => ({ ...m, time: t(m.time, locale), title: t(m.title, locale), text: t(m.text, locale), alt: t(m.alt, locale) }))} />

      <section className="home-wrap vabout__end">
        {faces.length > 0 && <div className="vabout__faces" aria-hidden="true">{faces.map((s) => <span key={s.id}><ImgSlot src={s.avatar_url!} alt="" sizes="160px" /></span>)}</div>}
        <h2>{t('There is a chair waiting for you', locale)}</h2>
        <div>
          <Link className="home-btn home-btn--primary" href="/stylists">{t('Meet our stylists', locale)}</Link>
          <Link className="home-btn home-btn--ghost" href="/visit">{t('Salons and hours', locale)}</Link>
        </div>
      </section>
    </div>
    <StoryYears />
  </>;
}
