import type { Metadata } from 'next';
import { BridalWalk } from '@/components/site/scenes/bridal-walk';
import Link from 'next/link';
import { ImgSlot } from '@/components/site/img-slot';
import { AskSalonButton } from '@/components/site/salon-choice';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import { money } from '@/lib/format';
import { getPublicSite } from '@/lib/public-site';
import { salonLocations } from '@/lib/salon-locations';
import { whatsappNumber } from '@/lib/whatsapp';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Bride & Groom | Vero Salon, Pasyala',
  description: 'Bridal hair, make-up and dressing, and groom haircuts, beard and facials at Vero Salon in Pasyala, with prices.',
  alternates: { canonical: '/bridal' },
};

const PARTS = [
  { h: 'Hair', p: 'Buns, flowers and jewellery set to hold through the day.', img: '/images/pages/bridal-detail.webp', alt: 'A low bridal bun dressed with jasmine flowers' },
  { h: 'Make-up', p: 'Matched to your skin, your outfit and the light you will be in.', img: '/images/pages/svc-beauty.webp', alt: 'A make-up artist working on a bride' },
  { h: 'Dressing', p: 'Saree draping and every last pin, so you only have to walk out.', img: '/images/pages/look-bridal.webp', alt: 'A bride in an ivory saree and gold jewellery' },
];
// real packages from the price list that suit a groom
const GROOM = ['pkg-hair-beard', 'pkg-hair-beard-massage', 'pkg-hair-beard-cleanup', 'pkg-hair-beard-massage-facial', 'pkg-hair-beard-facial-pedicure'];
// the care people book in the weeks before; shown with live prices when on the price list
const BEFORE = ['gold-facial', 'herbal-facial', 'cleanup', 'hair-spa', 'threading', 'waxing', 'mani-pedi', 'pedicure'];

export default async function BridalPage() {
  const { services, locale, contact } = await getPublicSite();
  const bridal = services.find((s) => s.slug === 'bridal');
  const groom = GROOM.flatMap((slug) => services.filter((s) => s.slug === slug));
  const before = BEFORE.flatMap((slug) => services.filter((s) => s.slug === slug));

  // weddings are planned with the Pasyala salon, in a chat that already has the questions we need answered
  const pasyala = salonLocations(contact)[0]!;
  const wa = whatsappNumber(pasyala.phone);
  const message = [
    t('Hi Vero Salon, I would like to ask about a wedding booking.', locale),
    `${t('Salon', locale)}: ${t(pasyala.name, locale)}`,
    ...(bridal ? [`${t('Services', locale)}: ${t(bridal.name, locale)} (${money(bridal.price_lkr)})`] : []),
    `${t('Wedding date', locale)}: `,
    `${t('For the bride, the groom or both', locale)}: `,
  ].join('\n');
  const askButton = wa && <a className="home-btn home-btn--primary" href={`https://wa.me/${wa}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={19} />{t('Ask about your date', locale)}</a>;

  return <>
    <div className="vpage">
      <header className="vbride__hero">
        <div className="vbride__bg">
          <ImgSlot className="is-day" src="/images/pages/wedding-hero.webp" alt={t('A bride and groom getting ready together', locale)} priority unoptimized />
          <ImgSlot className="is-night" src="/images/pages/wedding-hero-night.webp" alt={t('A bride and groom getting ready together', locale)} unoptimized />
        </div>
        <div className="home-wrap">
          <div className="vbride__intro">
            <h1>{t('Your wedding morning, taken care of', locale)}</h1>
            <p>{t('Hair, make-up and dressing for the bride, a sharp cut and beard for the groom. One team, one place.', locale)}</p>
            <div className="vbride__cta">
              {askButton}
              {bridal && <span><b>{money(bridal.price_lkr)}</b><small>{t('Bridal package, {count} hours', locale).replace('{count}', String(Math.round(bridal.duration_min / 30) / 2))}</small></span>}
            </div>
          </div>
        </div>
      </header>

      <h2 className="home-wrap vbride__for">{t('For the bride', locale)}</h2>
      <section className="home-wrap vbride__parts" aria-label={t('What the bridal package covers', locale)}>
        {PARTS.map((part) => (
          <figure key={part.h}>
            <div><ImgSlot src={part.img} alt={t(part.alt, locale)} sizes="(max-width: 767px) 140vw, 52vw" /></div>
            <figcaption><h3>{t(part.h, locale)}</h3><p>{t(part.p, locale)}</p></figcaption>
          </figure>
        ))}
      </section>

      <section className="home-wrap vbride__groom">
        <div className="vbride__groom-photos">
          <div><ImgSlot src="/images/pages/groom-portrait.webp" alt={t('A groom in an ivory suit with a fresh haircut and beard', locale)} sizes="(max-width: 767px) 92vw, 40vw" /></div>
          <div><ImgSlot src="/images/pages/groom-prep.webp" alt={t('A barber finishing a groom’s beard line', locale)} sizes="(max-width: 767px) 1px, 24vw" /></div>
        </div>
        <div>
          <h2>{t('For the groom', locale)}</h2>
          <p>{t('A fresh cut, a clean beard line and a calm hour before the photos. Bring your brothers and friends along too.', locale)}</p>
          {groom.length > 0 && <ul className="vbride__prices">{groom.map((s) => <li key={s.id}><span>{t(s.name, locale)}</span><b>{money(s.price_lkr)}</b></li>)}</ul>}
          <AskSalonButton>{t('Book for the groom', locale)}</AskSalonButton>
        </div>
      </section>

      {before.length > 0 && (
        <section className="home-wrap vbride__before">
          <div>
            <h2>{t('In the weeks before', locale)}</h2>
            <p>{t('A little care before the day shows in the photos. For both of you, booked one by one.', locale)}</p>
            <AskSalonButton variant="ghost">{t('Book a visit', locale)}</AskSalonButton>
          </div>
          <ul className="vbride__prices">{before.map((s) => <li key={s.id}><span>{t(s.name, locale)}</span><b>{money(s.price_lkr)}</b></li>)}</ul>
        </section>
      )}

      <section className="home-wrap vbride__talk">
        <div>
          <h2>{t('Tell us the date and the look', locale)}</h2>
          <p>{t('Send a photo of your outfit or a style you like. We also do party hair and make-up for family and guests.', locale)}</p>
        </div>
        <div className="vbride__talk-go">{askButton}<a className="home-btn home-btn--ghost" href={`tel:${pasyala.phone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{pasyala.phone}</a></div>
        <Link href="/lookbook">{t('See the lookbook', locale)}</Link>
      </section>
    </div>
    <BridalWalk />
  </>;
}
