'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ImgSlot } from '@/components/site/img-slot';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon, type IconName } from '@/components/ui/icon';
import { telHref } from '@/lib/format';
import { t } from '@/lib/i18n/translations';

export type VisitSalon = {
  id: string; name: string; address: string; map: string; directions: string; whatsapp: string | null; phones: string[];
  door: string; doorAlt: string; doorNote: string;
  /** what to know before leaving home, one row each; `bold` is the part people look for */
  facts: { icon: IconName; label: string; lines: { text: string; bold?: string }[] }[];
};

/**
 * Top of the Visit page. Two doors, one per salon, that open when the page
 * loads; tapping one goes to that salon in the finder below. The finder shows
 * one salon at a time: its map, numbers, hours and parking. Both are in the
 * page's HTML, the other one hidden. Styles: visit-page.css.
 */
export function VisitSalons({ salons, locale, children }: { salons: VisitSalon[]; locale: string; children: ReactNode }) {
  const [on, setOn] = useState(salons[0]!.id);
  const finder = useRef<HTMLElement>(null);
  // each salon has its own WhatsApp here, so the floating one steps aside
  useEffect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver(([e]) => root.classList.toggle('visit-in-view', !!e?.isIntersecting), { rootMargin: '-70% 0px -5% 0px' });
    io.observe(finder.current!);
    return () => { io.disconnect(); root.classList.remove('visit-in-view'); };
  }, []);
  const enter = (id: string) => {
    setOn(id);
    finder.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      <header className="home-wrap vdoors">
        <div className="vdoors__text">{children}</div>
        <div className="vdoors__row">
          {salons.map((s) => (
            <button type="button" key={s.id} className="vdoor" onClick={() => enter(s.id)}>
              <span className="vdoor__frame"><ImgSlot src={s.door} alt={t(s.doorAlt, locale)} priority sizes="(max-width: 767px) 46vw, 24vw" /></span>
              <b>{t(s.name, locale)}</b>
              <small>{t(s.doorNote, locale)}</small>
            </button>
          ))}
        </div>
      </header>

      <section ref={finder} className="home-wrap vfind" id="salons" aria-labelledby="vfind-title">
        <div className="vfind__top">
          <h2 id="vfind-title">{t('Find your salon', locale)}</h2>
          <div className="vfind__tabs" role="group" aria-label={t('Choose a salon', locale)}>
            {salons.map((s) => <button type="button" key={s.id} aria-pressed={s.id === on} onClick={() => setOn(s.id)}>{t(s.name, locale)}</button>)}
          </div>
        </div>
        {salons.map((s) => (
          <article key={s.id} className="vfind__card" hidden={s.id !== on} aria-labelledby={`${s.id}-h`}>
            <div className="vfind__map"><iframe src={s.map} title={`${t('Map showing', locale)} Vero Salon ${t(s.name, locale)}`} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
            <div className="vfind__info">
              <h3 id={`${s.id}-h`}>{t(s.name, locale)}</h3>
              <address>{t(s.address, locale)}</address>
              <p className="vfind__phones">{s.phones.map((p) => <a key={p} href={telHref(p)}>{p}</a>)}</p>
              <dl>
                {s.facts.map((f) => (
                  <div key={f.label}><dt><Icon name={f.icon} size={18} />{t(f.label, locale)}</dt>
                    <dd>{f.lines.map((l) => <span key={l.text}>{l.text}{l.bold?.split(', ').map((b) => <b key={b}>{b}</b>)}</span>)}</dd></div>
                ))}
              </dl>
              <div className="vfind__go">
                <a className="home-btn home-btn--primary" href={s.directions} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={17} />{t('Directions', locale)}</a>
                {/* a computer has the numbers above; on a phone calling is one tap */}
                <a className="home-btn home-btn--ghost vfind__call" href={telHref(s.phones[0]!)}><Icon name="phone" size={17} />{t('Call', locale)}</a>
                {s.whatsapp && <a className="home-btn home-btn--ghost" href={s.whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={17} />{t('WhatsApp', locale)}</a>}
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
