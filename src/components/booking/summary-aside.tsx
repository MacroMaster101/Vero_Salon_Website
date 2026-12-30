'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Service } from '@/lib/supabase/types';
import { ImgSlot } from '@/components/site/img-slot';
import { Icon } from '@/components/ui/icon';
import { money } from '@/lib/format';
import { servicePhoto } from '@/lib/service-photo';
import { durationLabel } from '@/lib/i18n/duration';
import { t } from '@/lib/i18n/translations';

const SALON = '/images/visit/interior.webp';

export const servicePic = (s: Service) => { const p = servicePhoto(s); return p.type === 'img' ? p.src : SALON; };

/** How to pay and cancel: in the phone sheet, and under the picture on computers (booking-wizard.tsx). */
export const VisitNote = ({ locale }: { locale: string }) => (
  <ul className="vbk__note">
    <li><Icon name="cash" size={18} />{t('Pay by cash or bank transfer', locale)}</li>
    <li><Icon name="phone" size={18} />{t('Cancel free up to 2 hours before', locale)}</li>
  </ul>
);

/**
 * "Your visit": what is chosen so far, the total and the main button (children).
 * Beside the steps on computers. On phones it is a bar at the bottom with the
 * total and the button; the list button slides the whole ticket in from the right.
 * Every service has its own photo in the list. Styles: booking.css.
 */
export function SummaryAside({ services, stylist, when, message, step = 0, onRemove, onClear, onUndo, children, picture, date, locale = 'en' }: {
  services: Service[];
  stylist: string | null;
  when: { day: string; time: string } | null;
  /** why they can't continue yet, or what went wrong */
  message?: string | null;
  /** the step on screen: moving on closes the phone panel */
  step?: number;
  onRemove?: (id: string) => void;
  onClear?: () => void;
  /** right after "Clear all": brings the services back */
  onUndo?: () => void;
  children?: ReactNode;
  /** at the top of the phone ticket */
  picture?: ReactNode;
  /** the day as a calendar leaf, on the phone ticket */
  date?: ReactNode;
  locale?: string;
}) {
  const [openAt, setOpenAt] = useState<number | null>(null); // the step the phone panel was opened on
  const open = openAt === step && (services.length > 0 || !!onUndo);
  const box = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // a long list scrolls; keep the service just added in view
  useEffect(() => { list.current?.scrollTo?.({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [services.length]);
  // while the panel is open the page behind it is out of reach; Escape closes it
  useEffect(() => {
    if (!open) return;
    const close = () => setOpenAt(null);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const wide = window.matchMedia?.('(min-width: 900px)');
    const behind = [...box.current?.closest('.vbook')?.querySelectorAll<HTMLElement>('.vbook__bar, .vbk__main, .vbook__help') ?? []];
    const back = opener.current;
    behind.forEach((el) => { el.inert = true; });
    closer.current?.focus({ preventScroll: true });
    window.addEventListener('keydown', key);
    wide?.addEventListener?.('change', close);
    return () => {
      behind.forEach((el) => { el.inert = false; });
      window.removeEventListener('keydown', key);
      wide?.removeEventListener?.('change', close);
      back?.focus({ preventScroll: true });
    };
  }, [open]);
  const total = services.reduce((n, s) => n + s.price_lkr, 0);
  const minutes = services.reduce((n, s) => n + s.duration_min, 0);
  return (
    <>
    {open && <div className="vbk__shade" aria-hidden="true" onClick={() => setOpenAt(null)} />}
    <aside ref={box} {...(open && { role: 'dialog', 'aria-modal': true })} className={`vbk__visit${open ? ' is-open' : ''}${services.length > 2 ? ' is-many' : ''}${services.length ? '' : ' is-empty'}`} aria-label={t('Your visit', locale)}>
      {services.length === 0 && <div className="vbk__photo" aria-hidden="true"><ImgSlot src={SALON} alt="" sizes="max(640px, 33vw)" /></div>}
      <div className="vbk__lines" id="vbk-lines">
        <div className="vbk__visit-top">
          <h3>{t('Your visit', locale)}</h3>
          {services.length > 0 && <i aria-hidden="true">{services.length}</i>}
          {services.length > 1 && onClear && <button type="button" onClick={onClear}>{t('Clear all', locale)}</button>}
          {open && <button type="button" className="vbk__shut-panel" ref={closer} aria-label={t('Hide appointment details', locale)} onClick={() => setOpenAt(null)}><Icon name="xmark" size={18} /></button>}
        </div>
        <p className="vbk__place"><Icon name="pin" size={15} />Vero Salon, {t('Pasyala', locale)}</p>
        {services.length === 0 ? (
          <p className="vbk__hint" role={onUndo ? 'status' : undefined}>
            {t(onUndo ? 'All services removed.' : 'Tap any service to add it here and see your total.', locale)}
            {onUndo && <> <button type="button" onClick={onUndo}>{t('Undo', locale)}</button></>}
          </p>
        ) : (
          <ul ref={list}>
            {services.map((s) => (
              <li key={s.id}>
                <span className="vbk__thumb" aria-hidden="true"><ImgSlot src={servicePic(s)} alt="" sizes="max(240px, 12vw)" /></span>
                <div><span>{t(s.name, locale)}</span><p><b>{money(s.price_lkr)}</b><small>{durationLabel(s.duration_min, locale)}</small></p></div>
                {onRemove && <button type="button" onClick={() => onRemove(s.id)} aria-label={`${t('Remove', locale)}: ${t(s.name, locale)}`}><Icon name="xmark" size={14} /></button>}
              </li>
            ))}
          </ul>
        )}
        {when && (
          <dl>
            {open && date}
            <div><dt>{t('When', locale)}</dt><dd>{when.day}<br />{when.time}</dd></div>
            {stylist && <div><dt>{t('Stylist', locale)}</dt><dd>{stylist}</dd></div>}
          </dl>
        )}
      </div>
      {open && picture}
      {/* the main button also puts the panel away: what it says or opens is on the page */}
      <div className="vbk__pay" onClick={(e) => { if ((e.target as HTMLElement).closest('.vbk__next')) setOpenAt(null); }}>
        {message && <p className="vbk__msg" role="alert">{message}</p>}
        {services.length > 0 && (
          <div className="vbk__total" aria-live="polite">
            <b>{money(total)}</b>
            <small><span>{t(services.length === 1 ? '{count} service' : '{count} services', locale).replace('{count}', String(services.length))}, </span>{durationLabel(minutes, locale)}</small>
            <button type="button" className="vbk__more" ref={opener} aria-expanded={open} aria-controls="vbk-lines" aria-label={t('Show appointment details', locale)} onClick={() => setOpenAt(step)}><Icon name="rows" size={21} /><i key={services.length} aria-hidden="true">{services.length}</i></button>
          </div>
        )}
        {services.length > 0 && <VisitNote locale={locale} />}
        {children}
      </div>
    </aside>
    </>
  );
}
