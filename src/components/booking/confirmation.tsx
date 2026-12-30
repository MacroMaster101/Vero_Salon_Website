'use client';
import { useRef, useState } from 'react';
import type { CreateResult } from '@/app/book/actions';
import type { Service } from '@/lib/supabase/types';
import type { BookingSalon } from './booking-provider';
import { servicePic } from './summary-aside';
import { TicketPicture } from './salon-corner';
import { SalonStreet } from './salon-street';
import { ImgSlot } from '@/components/site/img-slot';
import { Icon } from '@/components/ui/icon';
import { dayLabel, timeRange, visitIcs } from '@/lib/booking-days';
import { nightLabel } from '@/lib/visit-time';
import { money } from '@/lib/format';
import { useAuthPopup } from '@/components/auth/auth-popup';
import { signInPath } from '@/lib/auth/sign-in-path';
import { t } from '@/lib/i18n/translations';
import { savePicture, ticketPicture } from '@/lib/ticket-image';

type Success = Extract<CreateResult, { ok: true }>;

const BITS = ['#cc0000', '#ffd98a', '#3f7f74', '#ff7a6b', '#4a7fa8'];

/** The last screen: a ticket with the visit on it, and a stub with what to pay, the reference and what to do next. */
export function Confirmation({ result, services, date, time, salon, customerName, onRestart, locale = 'en' }: {
  result: Success;
  /** what was booked, for the photos */
  services: Service[];
  date: string;
  time: string;
  salon?: BookingSalon;
  customerName: string;
  onRestart: () => void;
  locale?: string;
}) {
  const { open: openAccount } = useAuthPopup();
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const ticket = useRef<HTMLDivElement>(null);
  const day = nightLabel(dayLabel(date, locale, { weekday: 'long', day: 'numeric', month: 'long' }), time, locale);
  const hours = timeRange(time, result.durationMin, locale);
  const place = `Vero Salon, ${t('Pasyala', locale)}`;
  const firstName = customerName.trim().split(/\s+/)[0] ?? '';

  async function copy() {
    try { await navigator.clipboard.writeText(result.reference); setCopied(true); } catch { /* blocked: the number is on screen anyway */ }
  }
  function saveToCalendar() {
    const ics = visitIcs({ reference: result.reference, date, time, minutes: result.durationMin, services: result.serviceNames, place: `Vero Salon, ${salon?.address ?? 'Pasyala'}` });
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    Object.assign(document.createElement('a'), { href: url, download: `vero-${result.reference}.ics` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  async function saveAsPicture() {
    setSaving(true);
    try {
      const blob = await ticketPicture({
        title: t("You're booked in.", locale), day, time: hours, stylist: `${t('Stylist', locale)}: ${result.stylistName}`, place, address: salon?.address ?? '', phone: salon?.phone ?? '',
        services: services.map((s) => ({ name: t(s.name, locale), price: money(s.price_lkr) })),
        payLabel: t('Pay at salon', locale), pay: money(result.priceLkr), referenceLabel: t('Reference', locale), reference: result.reference,
      }, ticket.current?.querySelector<SVGSVGElement>('.vbk-ticket__pals svg') ?? null);
      if (blob) await savePicture(blob, `vero-${result.reference}.png`);
    } finally { setSaving(false); }
  }

  return (
    <div className="vbk-done">
      <div className="vbk-done__in">
        <div className="vbk-ticket" ref={ticket}>
          <div className="vbk-ticket__main">
            <header>
              <span className="vbk-ticket__bits" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ left: `${(i * 37 + 4) % 100}%`, background: BITS[i % 5], animationDelay: `${(i * 7) % 10 / 10}s`, rotate: `${i * 47}deg` }} />)}</span>
              <span className="vbk-ticket__check" aria-hidden="true"><Icon name="check" size={22} strokeWidth={2.8} /></span>
              <div>
                <h1 role="status">{t("You're booked in.", locale)}</h1>
                <p>{t('Thank you, {name}. See you soon.', locale).replace('{name}', firstName)}</p>
              </div>
              <TicketPicture />
            </header>
            <div className="vbk-ticket__visit">
              <div className="vbk-ticket__when">
                <span className="vbk__date" aria-hidden="true"><small>{dayLabel(date, locale, { month: 'short' })}</small>{Number(date.slice(8))}</span>
                <div>
                  <b>{day}</b>
                  <span>{hours}</span>
                </div>
                <p><Icon name="user" size={16} /><span className="sr-only">{t('Stylist', locale)}: </span>{result.stylistName}</p>
                <p><Icon name="pin" size={16} />{place}{salon && <a href={salon.directions} target="_blank" rel="noopener noreferrer">{t('Directions', locale)}</a>}</p>
              </div>
              <ul className={services.length > 3 ? 'is-many' : undefined}>
                {services.map((s) => (
                  <li key={s.id}>
                    <span className="vbk__thumb" aria-hidden="true"><ImgSlot src={servicePic(s)} alt="" sizes="max(240px, 12vw)" /></span>
                    <span>{t(s.name, locale)}<small>{money(s.price_lkr)}</small></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="vbk-ticket__stub">
            <dl>
              <div><dt>{t('Pay at salon', locale)}</dt><dd>{money(result.priceLkr)}</dd></div>
              <div><dt>{t('Reference', locale)}</dt><dd><button type="button" onClick={() => void copy()} aria-label={`${t('Copy reference', locale)}: ${result.reference}`}>{result.reference}<small aria-live="polite">{t(copied ? 'Copied' : 'Copy', locale)}</small></button></dd></div>
            </dl>
            <div className="vbk-ticket__go">
              <button type="button" className="home-btn home-btn--primary" onClick={saveToCalendar}><Icon name="calendar" size={17} />{t('Add to calendar', locale)}</button>
              <button type="button" className="home-btn home-btn--ghost" disabled={saving} onClick={() => void saveAsPicture()}><Icon name="image" size={17} />{t('Save as picture', locale)}</button>
            </div>
          </div>
        </div>

        <div className="vbk-done__after">
          {result.isGuest && result.email && (
            <div className="vbk-done__claim">
              <p><b>{t('Keep this booking safe', locale)}</b>{t('Make a free account with {email} to see, move or cancel it from any device.', locale).replace('{email}', result.email)}</p>
              <a className="home-btn home-btn--ghost" href={signInPath({ form: 'signup' })} onClick={(e) => openAccount?.(e, 'signup', result.email ?? '')}>{t('Create my account', locale)}</a>
            </div>
          )}
          <button type="button" className="vbk-done__again" onClick={onRestart}>{t('Book another visit', locale)}</button>
        </div>
      </div>
      <SalonStreet />
    </div>
  );
}
