import { localDate } from '@/lib/i18n/local-date';
import { getSiteSettings } from '@/lib/settings/get';
import { bookingOpen } from '@/lib/settings/schema';
import type { Metadata } from 'next';
import { VisitRide } from '@/components/site/scenes/visit-ride';
import Link from 'next/link';
import { whatsappNumber } from '@/lib/whatsapp';
import { BookButton } from '@/components/site/book-button';
import { ImgSlot } from '@/components/site/img-slot';
import { LiveStatus } from '@/components/site/live-status';
import { VisitSalons, type VisitSalon } from '@/components/site/visit-salons';
import { Icon } from '@/components/ui/icon';
import { hoursRangeLabel, telHref } from '@/lib/format';
import { getUpcomingClosures } from '@/lib/lk-holidays';
import { getPublicSite } from '@/lib/public-site';
import { DAYS, faqs, OPENING_HOURS } from '@/lib/salon-content';
import { locationDirections, salonLocations } from '@/lib/salon-locations';
import type { BusinessHour } from '@/lib/supabase/types';
import { holidayName } from '@/lib/i18n/holiday-name';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Visit Us | Vero Salon, Pasyala & Kaleliya',
  description: 'Maps, phone numbers and opening hours for Vero Salon in Pasyala and Kaleliya, how a visit works, and answers to common questions.',
  alternates: { canonical: '/visit' },
};

const WAYS = [
  { id: 'book', h: 'Book ahead', p: 'For Pasyala. Your stylist is ready when you arrive.', img: '/images/visit/way-book.webp', alt: 'A man choosing a salon time on his phone at home',
    steps: ['Pick your services, a stylist and a time online.', 'Come in and tell us your idea, or show a photo.', 'Pay at the salon once you are happy with the result.'] },
  { id: 'walk', h: 'Just walk in', p: 'For both salons, any time we are open.', img: '/images/visit/way-walk.webp', alt: 'A father and son walking in, greeted by a stylist',
    steps: ['Drop by. No call or appointment needed.', 'The first free stylist looks after you.', 'Pay at the salon once you are happy with the result.'] },
];

const DOORS: Record<string, Pick<VisitSalon, 'door' | 'doorAlt' | 'doorNote'> & { parking: string }> = {
  pasyala: { door: '/images/visit/door-day.webp', doorAlt: 'A stylist holding the salon door open for a guest in the morning', doorNote: 'Walk in or book online', parking: 'Free space for guests at the salon' },
  kaleliya: { door: '/images/visit/door-night.webp', doorAlt: 'A stylist holding the salon door open for a guest at night', doorNote: 'Walk-ins welcome', parking: 'On the street, right by the salon' },
};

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
  const dateFmt = { format: (d: Date) => localDate(d, locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) };

  const found = salonLocations(contact);
  const hello = encodeURIComponent(t("Hi Vero Salon, I'd like to book an appointment!", locale));
  const salons: VisitSalon[] = found.map((salon) => {
    const { parking, ...door } = DOORS[salon.id]!;
    const wa = whatsappNumber(salon.phone);
    return {
      id: salon.id, name: salon.name, address: salon.address, map: salon.mapEmbedUrl, directions: locationDirections(salon),
      whatsapp: wa ? `https://wa.me/${wa}?text=${hello}` : null, phones: [salon.phone, ...(salon.onlineBooking && contact.phoneOther ? [contact.phoneOther] : [])], ...door,
      facts: [
        { icon: 'people', label: 'Walk in', lines: [{ text: t('Every day', locale), bold: hoursRangeLabel(OPENING_HOURS, locale) }] },
        { icon: 'calendar', label: 'Online booking', lines: salon.onlineBooking ? hourGroups(hours, locale).map((g) => ({ text: g.days, bold: g.label })) : [{ text: t('No booking needed, just drop in.', locale) }] },
        { icon: 'pin', label: 'Parking', lines: [{ text: t(parking, locale) }] },
        ...(closures.length > 0 ? [{ icon: 'clock' as const, label: 'Closed on', lines: closures.map((c) => ({ text: holidayName(c.name, locale), bold: dateFmt.format(new Date(`${c.date}T00:00:00Z`)) })) }] : []),
      ],
    };
  });

  return <>
    <div className="vpage">
      <VisitSalons salons={salons} locale={locale}>
        <h1>{t('Two salons, one warm welcome', locale)}</h1>
        <div className="vdoors__now"><LiveStatus locale={locale} closedDates={closures.map((c) => c.date)} /><p>{t('Both open daily', locale)}, {hoursRangeLabel(OPENING_HOURS, locale)}</p></div>
      </VisitSalons>

      <section className="home-wrap vhow" id="how">
        <h2>{t('Two easy ways to come in', locale)}</h2>
        <div className="vhow__ways">
          {WAYS.map((way) => (
            <article key={way.id}>
              <div className="vhow__photo"><ImgSlot src={way.img} alt={t(way.alt, locale)} sizes="(max-width: 767px) 100vw, 46vw" /></div>
              <div className="vhow__text">
                <h3>{t(way.h, locale)}</h3>
                <p>{t(way.p, locale)}</p>
                <ol>{way.steps.map((step) => <li key={step}>{t(step, locale)}</li>)}</ol>
                {way.id === 'book' ? <BookButton>{t('Book a visit', locale)}</BookButton> : <Link className="home-btn home-btn--ghost" href="#salons">{t('Find your salon', locale)}</Link>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-wrap vask" id="faq">
        <div className="vask__side">
          <h2>{t('Good to know before you come', locale)}</h2>
          <div className="vask__desk">
            <ImgSlot src="/images/visit/desk.webp" alt={t('The salon’s receptionist answering the phone', locale)} sizes="(max-width: 1199px) 100vw, 38vw" />
            <div><p>{t('Something else on your mind?', locale)}</p>
              {found.map((s) => <a key={s.id} href={telHref(s.phone)}><Icon name="phone" size={16} /><span>{t(s.name, locale)}</span><b>{s.phone}</b></a>)}</div>
          </div>
        </div>
        <div className="vask__list">{faqs(bookingOpen(await getSiteSettings())).map((item, i) => <details key={item.q} name="faq" open={i === 0}><summary>{t(item.q, locale)}<Icon name="plus" size={20} /></summary><p>{t(item.a, locale)}</p></details>)}</div>
      </section>
    </div>
    <VisitRide />
  </>;
}
