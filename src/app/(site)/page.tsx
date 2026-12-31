import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/settings/get';
import { bookingOpen } from '@/lib/settings/schema';
import { LocationPreview } from "@/components/site/location-preview";
import { getUpcomingClosures } from "@/lib/lk-holidays";
import { Words } from '@/components/site/words';
import { salonLocations, GOOGLE_LISTING } from "@/lib/salon-locations";
import Link from 'next/link';
import { t } from '@/lib/i18n/translations';
import { getPublicSite } from '@/lib/public-site';
import { faqs, STORY_VALUES } from '@/lib/salon-content';
import { Icon } from '@/components/ui/icon';
import { BookButton } from '@/components/site/book-button';
import { FaqChat } from '@/components/home/faq-chat';
import { whatsappNumber } from '@/lib/whatsapp';
import { ImgSlot } from '@/components/site/img-slot';
import { ServicePreview } from '@/components/home/services-tabs';
import { HeroFloats } from '@/components/home/hero-floats';
import { LookbookPreview } from '@/components/site/lookbook-preview';
import { MakeoverBooth } from '@/components/site/scenes/makeover-booth';
import { HeroPortraits } from '@/components/home/hero-portraits';
import { HowSteps } from '@/components/home/how-steps';
import { TeamBadges } from '@/components/home/team-badges';
import { GuestReviews } from '@/components/home/guest-reviews';
import { getGuestReviews } from '@/lib/queries';


export const metadata: Metadata = { alternates: { canonical: '/' } }; // title and description: layout.tsx

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const sp = await searchParams;
  const [guest, closures, { services, categories, gallery, stylists, hours, hero: storedHero, story: storedStory, contact: storedContact, reviewer, locale }] = await Promise.all([getGuestReviews(), getUpcomingClosures(), getPublicSite()]);
  const hero = { ...storedHero };
  if (hero.line1 === 'The art of') hero.line1 = 'Look good.';
  if (hero.line2Em === 'looking') hero.line2Em = 'Feel like';
  if (hero.line3 === 'remarkable.') hero.line3 = 'yourself.';
  if (['Est. — Pasyala · Sri Lanka', 'Men’s grooming in Pasyala', 'Your unisex salon in Pasyala'].includes(hero.eyebrow)) hero.eyebrow = 'Your unisex salons in Pasyala & Kaleliya';
  if (hero.lead.startsWith('A warm, unisex home') || hero.lead.startsWith('Precision cuts, fresh fades')) hero.lead = 'Fresh cuts, beautiful colour and a little time for yourself. Hair and beauty for women, men and children, all in one welcoming space.';
  for (const key of ['eyebrow', 'line1', 'line2Em', 'line3', 'lead'] as const) hero[key] = t(hero[key], locale);
  const story = { ...storedStory, heading: t(storedStory.heading, locale), paragraphs: storedStory.paragraphs.map(p => t(p, locale)), sign: t(storedStory.sign, locale) };
  const canBook = bookingOpen(await getSiteSettings());
  const translatedFaqs = faqs(canBook).map(f => ({ q: t(f.q, locale), a: t(f.a, locale) }));
  const waNumber = whatsappNumber(storedContact.phonePrimary);
  const looks = [...gallery].sort((a,b) => Number(/gents|beard/i.test(b.title)) - Number(/gents|beard/i.test(a.title))).slice(0,4);
  return <>
    {sp.deleted === '1' && <div className="salon-notice" role="status">{t('Your account and personal data have been deleted. Thank you for visiting Vero Salon.', locale)}</div>}

          {/* ── hero ── */}
          <section className="home-hero home-hero--portrait">
            <div className="home-wrap home-hero__grid">
              <div className="studio-hero-copy home-reveal">
                {hero.eyebrow && <span className="home-eyebrow">{hero.eyebrow}</span>}
                <h1 className="home-hero__display">
                  <span className="ln">{hero.line1}</span>
                  <span className="ln">{hero.line2Em}</span>
                  {hero.line3 && <span className="ln ln--accent">{hero.line3}</span>}
                </h1>
                <p className="home-hero__lead">{hero.lead}</p>
                <div className="home-hero__actions">
                  <BookButton variant="primary">{t('Book a visit', locale)}</BookButton>
                  <a className="home-link" href="/services">{t('See our services', locale)}</a>
                </div>
              </div>
              <HeroPortraits locale={locale} />
              <HeroFloats canBook={canBook} locale={locale} />
            </div>
          </section>

          {/* ── story / about ── */}
          <section className="home-section vstory" id="about">
            <div className="home-wrap vstory__grid">
              {/* photos: stylist at work, and a men's grooming shot overlapping its corner */}
              <div className="vstory__art home-reveal">
                <div className="vstory__main"><ImgSlot src="/images/generated/salon-care.webp" alt={t('Personal hair care and styling',locale)} eager sizes="(max-width: 1023px) 100vw, 46vw" /></div>
                <div className="vstory__inset"><ImgSlot src="/images/generated/beard-detail.webp" alt={t('Beard & grooming',locale)} sizes="(max-width: 1023px) 40vw, 18vw" /></div>
              </div>
              <div className="vstory__copy home-reveal">
                <h2 className="home-h"><Words text={t('Get to know Vero',locale)} /></h2>
                <p className="vstory__lead">{story.paragraphs[0]}</p>
                <ul className="vstory__values">{STORY_VALUES.map(value => <li key={value.h}><span className="vstory__icon" aria-hidden="true"><Icon name={value.icon} size={17} /></span><span><b>{t(value.h,locale)}</b>{t(value.p,locale)}</span></li>)}</ul>
                <Link className="salon-section-link" href="/about">{t('Read our story', locale)}</Link>
              </div>
            </div>
          </section>

          {/* ── how it works ── */}
          <section className="home-section salon-home-guide" id="how"><div className="home-wrap"><div className="sec-head home-reveal"><h2 className="home-h"><Words text={t('Your visit, made easy.',locale)} /></h2></div><HowSteps stepLabel={t('Step',locale)} paths={[
            {id:'book',label:'Book ahead',note:'Pick a time online and your stylist is ready when you arrive.',steps:[
              {h:'Book a slot',p:'Choose your service and a time that suits you.',img:'/images/visit/book-w.webp',alt:'A woman booking a salon visit on her phone',img2:'/images/visit/book-m.webp',alt2:'A man booking a haircut on his phone'},
              {h:'Consultation',p:'Tell us your idea. We will help shape the look.',img:'/images/visit/consult-m.webp',alt:'A barber talking through a haircut with a guest',img2:'/images/how/consultation.webp',alt2:'A stylist talking through looks with a guest'},
              {h:'Sit back',p:'Relax while we take care of the details.',img:'/images/visit/relax-w.webp',alt:'A guest relaxing during a hair wash',img2:'/images/visit/relax-m.webp',alt2:'A guest relaxing during a scalp massage'},
              {h:'Style & finish',p:'Check the result and leave feeling refreshed.',img:'/images/visit/finish-m.webp',alt:'A guest checking his fresh haircut in the mirror',img2:'/images/visit/finish-w.webp',alt2:'A guest smiling at her finished hair in the mirror'},
            ]},
            {id:'walk',label:'Walk in',note:'No booking? No problem. We are open daily, 10 AM to midnight, and a free stylist will look after you.',steps:[
              {h:'Walk in anytime',p:'Drop by any day between 10 AM and midnight. No appointment needed.',img:'/images/visit/walkin-m.webp',alt:'A stylist welcoming a guest at the door',img2:'/images/visit/walkin-w.webp',alt2:'A stylist welcoming a guest to the chair'},
              {h:'Meet a free stylist',p:'Whoever is free looks after you, so you rarely wait long.',img:'/images/visit/free-w.webp',alt:'A stylist preparing to style a guest',img2:'/images/visit/free-m.webp',alt2:'A barber giving a guest a fresh fade'},
              {h:'Sit back',p:'Relax while we take care of the details.',img:'/images/visit/relax-w.webp',alt:'A guest relaxing during a hair wash',img2:'/images/visit/relax-m.webp',alt2:'A guest relaxing during a scalp massage'},
              {h:'Style & finish',p:'Check the result and leave feeling refreshed.',img:'/images/visit/finish-m.webp',alt:'A guest checking his fresh haircut in the mirror',img2:'/images/visit/finish-w.webp',alt2:'A guest smiling at her finished hair in the mirror'},
            ]},
          ].map(path=>({id:path.id,label:t(path.label,locale),note:t(path.note,locale),steps:path.steps.map(s=>({title:t(s.h,locale),text:t(s.p,locale),img:s.img,alt:t(s.alt,locale),img2:s.img2,alt2:t(s.alt2,locale)}))}))} footer={<Link className="salon-section-link" href="/visit#how">{t('The full visit guide',locale)}</Link>} /></div></section>

          {/* ── services / pricing ── */}
          <section className="home-section salon-home-services" id="services">
            <div className="home-wrap">
              <div className="sec-head home-reveal">
                <h2 className="home-h"><Words text={t('Services & pricing', locale)} /></h2>
                <p className="home-lead">{t('From a quick tidy-up to a whole new look, find the care that fits your day.', locale)}</p>
              </div>
              <ServicePreview services={services} categories={categories} locale={locale} />
              <div className="sec-foot">
                <Link className="salon-section-link" href="/services">{t('View all services', locale)}</Link>
                <p>{t('Prices in LKR. Your stylist will confirm the final quote before starting.', locale)}</p>
              </div>
            </div>
          </section>

          {/* ── lookbook ── */}
          {looks.length > 0 && (
            <section className="home-section" id="looks" style={{ background: 'transparent' }}>
              <div className="home-wrap">
                {/* split header: title left, words and button right (Services above is centred) */}
                <div className="vlook-head home-reveal">
                  <h2 className="home-h"><Words text={`${t('Find your', locale)} ${t('next look.', locale)}`} /></h2>
                  <div className="vlook-head__side">
                    <p>{t('Fresh fades, soft colour and finishing touches. A little inspiration for your next visit.', locale)}</p>
                    <Link className="salon-section-link" href="/lookbook">{t('Explore the lookbook', locale)}</Link>
                  </div>
                </div>
                <LookbookPreview items={looks} locale={locale} />
              </div>
            </section>
          )}

          {/* ── stylists ── */}
          {stylists.length > 0 && (
            <section className="home-section salon-home-team" id="team">
              <div className="home-wrap">
                {/* one person: "Meet Roshan" stands beside the badge instead */}
                {stylists.length > 1 && <div className="sec-head home-reveal">
                  <h2 className="home-h"><Words text={t('Meet our stylists', locale)} /></h2>
                  <p className="home-lead">{t('A friendly, trained team dedicated to hair craft, colour and beauty care.', locale)}</p>
                </div>}
                {/* staff badges hanging from a rail; they swing and flip */}
                <TeamBadges stylists={stylists} locale={locale} />
                {stylists.length > 1 && <div className="sec-foot">
                  <Link className="salon-section-link" href="/stylists">{t('Meet the whole team', locale)}</Link>
                </div>}
              </div>
            </section>
          )}

          {/* ── reviews: score + bars on one side, drifting review wall on the other ── */}
            <section className="home-section salon-home-reviews" id="reviews">
              <div className="home-wrap">
                <GuestReviews me={reviewer} items={guest.items} summaries={guest.summaries} title={t('What guests say', locale)} more={<Link className="vrev__all" href="/reviews">{t('Read all reviews', locale)}<Icon name="chevron" size={15} /></Link>}
                  google={{ pasyala: { rating: storedContact.googleRatingPasyala, url: GOOGLE_LISTING.pasyala }, kaleliya: { rating: storedContact.googleRatingKaleliya, url: GOOGLE_LISTING.kaleliya } }} />
              </div>
            </section>

          {/* ── faq: a chat with the salon — tap a question, the answer is "typed" back ── */}
          <section className="home-section salon-home-faq" id="faq">
            <div className="home-wrap">
              <FaqChat items={translatedFaqs}
                heading={<h2 className="home-h"><Words text={t('Frequently asked questions', locale)} /></h2>}
                more={<Link href="/visit#faq" className="salon-section-link">{t('More about your visit',locale)}<Icon name="chevron" size={16} /></Link>}
                whatsapp={waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(t('Hi Vero Salon, I have a question.', locale))}` : null} />
            </div>
          </section>

          <LocationPreview locations={salonLocations(storedContact)} locale={locale} bookingHours={hours} phoneOther={storedContact.phoneOther} closures={closures} />
          <MakeoverBooth />


  </>;
}
