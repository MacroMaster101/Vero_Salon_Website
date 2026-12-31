'use client';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useBookingPaused } from '@/components/booking/booking-provider';
import { BookLink } from '@/components/site/book-button';
import { whatsappNumber } from '@/lib/whatsapp';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import { durationLabel } from '@/lib/i18n/duration';
import { t } from '@/lib/i18n/translations';
import type { SalonLocation } from '@/lib/salon-locations';

/** The salon they want to go to, asked once and remembered on this device. */
export type SalonPick = Pick<SalonLocation, 'id' | 'name' | 'address' | 'phone' | 'onlineBooking'> & { directions: string };
/** What they are asking about: goes into the WhatsApp message, and `slugs` into the booking. */
type About = { slugs?: string[]; names?: string[]; /** how long it all takes */ minutes?: number };

const KEY = 'vero-salon';
const CHANGED = 'vero-salon-changed';
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const watch = (fn: () => void) => {
  window.addEventListener(CHANGED, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(CHANGED, fn); window.removeEventListener('storage', fn); };
};

const Salons = createContext<{ salons: SalonPick[]; maxMinutes: number; locale: string; ask: (about: About) => void }>({ salons: [], maxMinutes: 0, locale: 'en', ask: () => {} });

/** The chosen salon (the first one until they choose) and a way to change it. */
export function useSalon() {
  const { salons } = useContext(Salons);
  const id = useSyncExternalStore(watch, saved, () => null);
  const salon = salons.find((s) => s.id === id) ?? salons[0];
  const choose = (next: string) => { try { localStorage.setItem(KEY, next); } catch {} window.dispatchEvent(new Event(CHANGED)); };
  return { salon, salons, choose };
}

/** Pasyala or Kaleliya, then how to come in: book (Pasyala), walk in, WhatsApp or call, all for that salon. Styles: salon-choice.css. */
export function SalonWays({ slugs = [], names = [], minutes = 0, needsPick }: About & { /** nothing is picked yet, so there is nothing to book */ needsPick?: boolean }) {
  const { locale, maxMinutes } = useContext(Salons);
  const { salon: picked, salons, choose } = useSalon();
  const paused = !!useBookingPaused();
  // services added make it a booking, so only the salon that takes them can be chosen
  const online = slugs.length > 0 ? salons.find((s) => s.onlineBooking) : undefined;
  const salon = online ?? picked;
  if (!salon) return null;
  const books = salon.onlineBooking; // the team sees it too; the booking page sends them to their dashboard
  // the booking page's own limit: the longest stretch the salon takes bookings for
  const tooLong = books && !paused && maxMinutes > 0 && minutes > maxMinutes;
  const wa = whatsappNumber(salon.phone);
  const text = [
    t('Hi Vero Salon, I have a question.', locale),
    `${t('Salon', locale)}: ${t(salon.name, locale)}`,
    names.length ? `${t('Services', locale)}: ${names.map((n) => t(n, locale)).join(', ')}` : '',
  ].filter(Boolean).join('\n');
  const directions = (style?: string) => <a className={style} href={salon.directions} target="_blank" rel="noopener noreferrer">{style && <Icon name="pin" size={17} />}{t('Directions', locale)}</a>;
  return (
    <div className="vways">
      <div className="vways__salons" role="group" aria-label={t('Which salon?', locale)}>
        {salons.map((s) => {
          const locked = !!online && !s.onlineBooking;
          return (
            <button key={s.id} type="button" aria-pressed={s.id === salon.id} disabled={locked} onClick={() => choose(s.id)}>
              <b>{locked && <Icon name="lock" size={14} />}{t(s.name, locale)}</b><small>{t(s.onlineBooking ? 'Book or walk in' : locked ? 'Walk in only' : 'Walk in', locale)}</small>
            </button>
          );
        })}
      </div>
      {tooLong && <p className="vways__long" role="status"><Icon name="clock" size={17} />{t('One visit can be up to {time}. Remove a service to continue, or book a second visit.', locale).replace('{time}', durationLabel(maxMinutes, locale))}</p>}
      <div className="vways__go">
        {books && ((needsPick && !paused) || tooLong
          ? <button type="button" className="home-btn home-btn--primary" disabled><Icon name="calendar" size={17} />{t('Book this visit', locale)}</button>
          : <BookLink className="home-btn home-btn--primary" slugs={slugs} names={names} icon={<Icon name="calendar" size={17} />} pausedText="Book on WhatsApp">{t(slugs.length ? 'Book this visit' : 'Book online', locale)}</BookLink>)}
        {!books && directions('home-btn home-btn--primary')}
        {wa && !(books && paused) && <a className="home-btn home-btn--ghost" href={`https://wa.me/${wa}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} />{t('WhatsApp', locale)}</a>}
        <a className="home-btn home-btn--ghost" href={`tel:${salon.phone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{salon.phone}</a>
      </div>
      <p className="vways__note"><Icon name="people" size={17} /><span><b>{t('Walk in any day, 10 AM to midnight', locale)}</b><br />{t(salon.address, locale)}{books && <> {directions()}</>}</span></p>
    </div>
  );
}

/** Holds the salons for the site and the one "Where would you like to go?" pop-up. */
export function SalonChoiceProvider({ salons, maxMinutes = 0, locale, children }: { salons: SalonPick[]; /** longest visit that can be booked online */ maxMinutes?: number; locale: string; children: ReactNode }) {
  const [about, setAbout] = useState<About | null>(null);
  return (
    <Salons.Provider value={{ salons, maxMinutes, locale, ask: setAbout }}>
      {children}
      {about && <Ask about={about} locale={locale} onClose={() => setAbout(null)} />}
    </Salons.Provider>
  );
}

function Ask({ about, locale, onClose }: { about: About; locale: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = box.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    // a click beside the panel lands on the dialog itself; a link inside leads away, so it closes too
    <dialog className="vsalons" ref={box} aria-labelledby="vsalons-title" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest('a')) onClose(); }}>
      <div className="vsalons__in">
        <header>
          <h2 id="vsalons-title">{t('Where would you like to go?', locale)}</h2>
          <button type="button" className="vsalons__x" aria-label={t('Close', locale)} onClick={onClose}><Icon name="xmark" size={18} /></button>
        </header>
        <SalonWays {...about} />
      </div>
    </dialog>
  );
}

/** A button that asks which salon first. */
export function AskSalonButton({ variant = 'primary', children, ...about }: About & { variant?: 'primary' | 'ghost'; children: ReactNode }) {
  const { ask } = useContext(Salons);
  return <button type="button" className={`home-btn home-btn--${variant}`} aria-haspopup="dialog" onClick={() => ask(about)}>{children}</button>;
}
