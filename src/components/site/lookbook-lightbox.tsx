'use client';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { GalleryItem } from '@/lib/supabase/types';
import { ImgSlot } from '@/components/site/img-slot';
import { t } from '@/lib/i18n/translations';
import { Icon } from '@/components/ui/icon';

const OPEN_MS = 620;
const CLOSE_MS = 420;
const EASE = 'cubic-bezier(.2,.8,.2,1)';

/* A look's popup, centred on the screen: the video (or photo) on the left, the
   look's details on the right (tag, name, caption, when it was added).
   The × (or Esc, or a click outside) closes it.
   Opening: the photo grows out of the card that was clicked (origin) into
   its place while the details slide in; closing shrinks it back into the
   card. Phones: photo on top, details under it.
   Styles: lookbook-section.css (.vlb). Reduced motion: a plain fade. */
export function LookbookLightbox({ active, origin, locale, onClose }: { active: GalleryItem | null; origin?: HTMLElement | null; locale: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // the card's photo box, in the media box's frame: translate + scale for FLIP
  const fromCard = useCallback(() => {
    const m = media.current;
    const card = origin?.querySelector('img')?.getBoundingClientRect() ?? origin?.getBoundingClientRect();
    if (!m || !card || card.width === 0) return null;
    const to = m.getBoundingClientRect();
    if (card.bottom < 0 || card.top > innerHeight) return null;   // card scrolled away: just fade
    return `translate(${card.left - to.left}px, ${card.top - to.top}px) scale(${card.width / to.width}, ${card.height / to.height})`;
  }, [origin]);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useLayoutEffect(() => {
    if (!active) return;
    const el = dialog.current;
    if (!el) return;
    closing.current = false;
    el.showModal();
    const previousOverflow = document.body.style.overflowY;
    document.body.style.overflowY = 'hidden';
    const from = reduced() ? null : fromCard();
    if (from) media.current?.animate([{ transform: from, borderRadius: '22px' }, { transform: 'none' }], { duration: OPEN_MS, easing: EASE });
    el.classList.add('is-open');
    return () => { el.classList.remove('is-open', 'is-closing'); el.close(); document.body.style.overflowY = previousOverflow; };
  }, [active, fromCard]);

  const close = useCallback(() => {
    const el = dialog.current;
    if (!el || closing.current) return;
    closing.current = true;
    el.classList.add('is-closing');
    const to = reduced() ? null : fromCard();
    const done = () => onClose();
    if (to && media.current) {
      media.current.animate([{ transform: 'none' }, { transform: to, borderRadius: '22px' }], { duration: CLOSE_MS, easing: EASE, fill: 'forwards' }).finished.then(done, done);
    } else {
      window.setTimeout(done, reduced() ? 0 : 240);
    }
  }, [fromCard, onClose]);

  // a video starts playing on open, from the start
  useEffect(() => {
    const v = media.current?.querySelector('video');
    if (v) { v.currentTime = 0; v.play().catch(() => {}); }
  }, [active]);

  const added = active?.created_at
    ? new Intl.DateTimeFormat(locale === 'si' ? 'si-LK' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(active.created_at))
    : null;

  return <dialog
    ref={dialog}
    className="vlb"
    aria-label={active ? t(active.title, locale) : t('The lookbook', locale)}
    onCancel={e => { e.preventDefault(); close(); }}
    onClick={e => { if (e.target === e.currentTarget) close(); }}
  >
    {active && <div className="vlb__panel">
      <button type="button" className="vlb__close" aria-label={t('Close', locale)} onClick={close}><Icon name="xmark" size={18} /></button>
      <div className="vlb__media" ref={media}>
        {active.video_url
          ? <video src={active.video_url} poster={active.image_url} muted loop playsInline autoPlay controls preload="metadata" aria-label={t(active.title, locale)} />
          : <ImgSlot src={active.image_url} alt={t(active.title, locale)} priority sizes="(max-width: 767px) 100vw, 60vw" />}
      </div>
      <div className="vlb__info">
        <div className="vlb__chips">
          {active.tag && <span className="vlb__tag">{t(active.tag, locale)}</span>}
          <span className="vlb__kind">{t(active.video_url ? 'Video' : 'Photo', locale)}</span>
        </div>
        <h2 className="vlb__title">{t(active.title, locale)}</h2>
        {active.category && <p className="vlb__caption">{t(active.category, locale)}</p>}
        <dl className="vlb__meta">
          {added && <div><dt>{t('Added', locale)}</dt><dd><Icon name="calendar" size={15} />{added}</dd></div>}
          {active.tag && <div><dt>{t('Style', locale)}</dt><dd><Icon name="tag" size={15} />{t(active.tag, locale)}</dd></div>}
        </dl>
      </div>
    </div>}
  </dialog>;
}
