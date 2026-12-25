import type { Metadata } from 'next';
import { Fragment } from 'react';
import { whatsappNumber } from '@/components/home/whatsapp-fab';
import { BookButton } from '@/components/site/book-button';
import { ImgSlot } from '@/components/site/img-slot';
import { LiveStatus } from '@/components/site/live-status';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import { hoursRangeLabel } from '@/lib/format';
import { getUpcomingClosures } from '@/lib/lk-holidays';
import { getPublicSite } from '@/lib/public-site';
import { DAYS, FAQS, OPENING_HOURS } from '@/lib/salon-content';
import { locationDirections, salonLocations } from '@/lib/salon-locations';
import type { BusinessHour } from '@/lib/supabase/types';
import { holidayName } from '@/lib/i18n/holiday-name';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Visit Us | Vero Salon, Pasyala & Kaleliya',
  description: 'Maps, phone numbers and opening hours for Vero Salon in Pasyala and Kaleliya, how a visit works, and answers to common questions.',
};

const WAYS = [
  { id: 'book', h: 'Book ahead', p: 'For Pasyala. Your stylist is ready when you arrive.', img: '/images/visit/book-w.webp', alt: 'A woman booking a salon visit on her phone',
    steps: ['Pick your services, a stylist and a time online.', 'Come in and tell us your idea, or show a photo.', 'Pay at the salon once you are happy with the result.'] },
  { id: 'walk', h: 'Just walk in', p: 'For both salons, any time we are open.', img: '/images/visit/walkin-m.webp', alt: 'A stylist welcoming a guest at the door',
    steps: ['Drop by. No call or appointment needed.', 'The first free stylist looks after you.', 'Pay at the salon once you are happy with the result.'] },
];

/** Days with the same times become one line: "Monday to Friday", "Every day". */
function hourGroups(hours: BusinessHour[], locale: string) {
  const groups: { from: number; to: number; label: string }[] = [];
  DAYS.forEach(({ dow }, i) => {
    const row = hours.find((h) => h.day_of_week === dow);
    const label = !row || row.is_closed ? t('Closed', locale) : hoursRangeLabel(row, locale);
    const last = groups.at(-1);
    if (last && last.label === label) last.to = i; else groups.push({ from: i, to: i, label });
  });
  return groups.map((g) => ({
    label: g.label,
    days: g.from === 0 && g.to === 6 ? t('Every day', locale) : g.from === g.to ? t(DAYS[g.from]!.label, locale) : `${t(DAYS[g.from]!.label, locale)} – ${t(DAYS[g.to]!.label, locale)}`,
  }));
}

export default async function VisitPage() {
  const [{ contact, hours, locale }, closures] = await Promise.all([getPublicSite(), getUpcomingClosures()]);
  const dateFmt = new Intl.DateTimeFormat(locale === 'si' ? 'si-LK' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

  return (
    <div className="vpage">
      <header className="home-wrap vpage__head vpage__head--split">
        <h1>{t('Two salons, one warm welcome', locale)}</h1>
        <div className="vgo__now"><LiveStatus locale={locale} closedDates={closures.map((c) => c.date)} /><p>{t('Both open daily', locale)}, {hoursRangeLabel(OPENING_HOURS, locale)}</p></div>
      </header>

      <div className="home-wrap vgo">
        {salonLocations(contact).map((salon) => {
          const phones = [salon.phone, ...(salon.onlineBooking && contact.phoneOther ? [contact.phoneOther] : [])];
          const wa = whatsappNumber(salon.phone);
          return (
            <section className="vgo__salon" id={salon.id} key={salon.id} aria-labelledby={`${salon.id}-h`}>
              <div className="vgo__map"><iframe src={salon.mapEmbedUrl} title={`${t('Map showing', locale)} Vero Salon ${t(salon.name, locale)}`} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
              <div className="vgo__info">
                <h2 id={`${salon.id}-h`}>{t(salon.name, locale)}</h2>
                <address>{t(salon.address, locale)}</address>
                <dl>
                  <div><dt>{t('Phone', locale)}</dt><dd>{phones.map((p, i) => <Fragment key={p}>{i > 0 && <br />}<a href={`tel:${p.replace(/\s/g, '')}`}>{p}</a></Fragment>)}</dd></div>
                  <div><dt>{t('Walk in', locale)}</dt><dd>{t('Every day', locale)}<b>{hoursRangeLabel(OPENING_HOURS, locale)}</b></dd></div>
                  {salon.onlineBooking && <div><dt>{t('Online booking', locale)}</dt><dd>{hourGroups(hours, locale).map((g) => <span key={g.days}>{g.days}<b>{g.label}</b></span>)}</dd></div>}
                  {closures.length > 0 && <div><dt>{t('Closed on', locale)}</dt><dd>{closures.map((c) => <span key={c.date}>{dateFmt.format(new Date(`${c.date}T00:00:00Z`))}<small>{holidayName(c.name, locale)}</small></span>)}</dd></div>}
                </dl>
                <div className="vgo__go">
                  <a className="home-btn home-btn--primary" href={locationDirections(salon)} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={17} />{t('Directions', locale)}</a>
                  {wa && <a className="home-btn home-btn--ghost" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={17} />{t('WhatsApp', locale)}</a>}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <section className="home-wrap vhow" id="how">
        <h2>{t('Two easy ways to come in', locale)}</h2>
        <div className="vhow__ways">
          {WAYS.map((way) => (
            <article key={way.id}>
              <div className="vhow__photo"><ImgSlot src={way.img} alt={t(way.alt, locale)} sizes="(max-width: 767px) 100vw, 46vw" /></div>
              <h3>{t(way.h, locale)}</h3>
              <p>{t(way.p, locale)}</p>
              <ol>{way.steps.map((step) => <li key={step}>{t(step, locale)}</li>)}</ol>
              {way.id === 'book' && <BookButton>{t('Book a visit', locale)}</BookButton>}
            </article>
          ))}
        </div>
      </section>

      <section className="home-wrap vask" id="faq">
        <div><h2>{t('Good to know before you come', locale)}</h2><p>{t('Something else on your mind? Call us, we are happy to help.', locale)}</p></div>
        <div className="vask__list">{FAQS.map((item, i) => <details key={item.q} name="faq" open={i === 0}><summary>{t(item.q, locale)}<Icon name="plus" size={20} /></summary><p>{t(item.a, locale)}</p></details>)}</div>
      </section>
    </div>
  );
}
