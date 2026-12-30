'use client';
import Link from 'next/link';
import { ImgSlot } from '@/components/site/img-slot';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import type { BookingSalon } from './booking-provider';
import { t } from '@/lib/i18n/translations';

/** Shown in place of the booking steps while online booking is closed. */
export function ComingSoon({ locale = 'en', message = null, salon, staffHome = null }: { locale?: string; message?: string | null; salon?: BookingSalon; /** set for signed-in staff, who take bookings from their dashboard */ staffHome?: string | null }) {
  const phone = salon?.phone ?? '077 369 9620';
  const digits = phone.replace(/\D/g, '');
  if (staffHome) return (
    <div className="vbk-soon vbk-soon--staff">
      <div className="vbk-soon__text">
        <h3>{t('You are signed in as staff', locale)}</h3>
        <p>{t('This page is for customers. Your bookings are in your dashboard.', locale)}</p>
        <Link className="home-btn home-btn--primary" href={staffHome}>{t('Open my dashboard', locale)}</Link>
      </div>
    </div>
  );
  return (
    <div className="vbk-soon">
      <div className="vbk-soon__photo" aria-hidden="true"><ImgSlot src="/images/visit/book-w.webp" alt="" priority sizes="(max-width: 767px) 100vw, max(720px, 50vw)" /></div>
      <div className="vbk-soon__text">
        <h3>{t(message ? 'Online booking is paused' : 'Online booking opens soon', locale)}</h3>
        <p>{t(message ?? 'Until then, message or call us and we will book your visit for you.', locale)}</p>
        <a className="home-btn home-btn--primary" href={`https://wa.me/${digits.replace(/^0/, '94')}?text=${encodeURIComponent("Hi Vero Salon, I'd like to book an appointment!")}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />{t('Message on WhatsApp', locale)}</a>
        <a className="home-btn home-btn--ghost" href={`tel:${digits}`}><Icon name="phone" size={17} />{phone}</a>
        <p className="vbk-soon__walk">{t('Or just walk in at Pasyala or Kaleliya, no booking needed.', locale)}</p>
      </div>
    </div>
  );
}
