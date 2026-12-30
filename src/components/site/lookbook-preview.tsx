'use client';
import { useState, type CSSProperties } from 'react';
import type { GalleryItem } from '@/lib/supabase/types';
import { ImgSlot } from '@/components/site/img-slot';
import { LookbookLightbox } from '@/components/site/lookbook-lightbox';
import { t } from '@/lib/i18n/translations';

const MEN = /gents|fade|beard|men/i;

/* Home lookbook: a staggered row of tall portrait cards (every second one
   steps down), men's and women's looks taking turns. The look's name sits on
   the photo; hovering zooms the photo and shows "View look". A card opens the
   look in its popup (growing out of the card). The split header (title left,
   words and "Explore the lookbook" right) is in the page.
   Styles: lookbook-section.css. */
export function LookbookPreview({ items, locale }: { items: GalleryItem[]; locale: string }) {
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const men = items.filter(item => MEN.test(`${item.title} ${item.tag}`));
  const others = items.filter(item => !MEN.test(`${item.title} ${item.tag}`));
  const looks: GalleryItem[] = [];
  for (let i = 0; looks.length < 4 && (i < men.length || i < others.length); i++) {
    if (others[i]) looks.push(others[i]!);
    if (men[i] && looks.length < 4) looks.push(men[i]!);
  }
  if (!looks.length) return null;
  return <>
    <div className="vlook" style={{ ['--n' as string]: looks.length } as CSSProperties}>
      {looks.map((item, i) => (
        <button
          key={item.id}
          type="button"
          className="vlook__card home-reveal"
          style={{ ['--i' as string]: i } as CSSProperties}
          onClick={e => { setOrigin(e.currentTarget); setActive(item); }}
          aria-label={`${t('View look', locale)}: ${t(item.title, locale)}`}
        >
          <span className="vlook__img"><ImgSlot src={item.image_url} alt={t(item.title, locale)} sizes="(max-width: 1023px) 50vw, 25vw" /></span>
          {item.tag && <span className="vlook__tag">{item.video_url && <svg width=".5625rem" height=".625rem" viewBox="0 0 9 10" aria-hidden="true"><path d="M0 0l9 5-9 5z" fill="currentColor" /></svg>}{t(item.tag, locale)}</span>}
          <span className="vlook__cap">
            <b>{t(item.title, locale)}</b>
            {item.category && <small>{t(item.category, locale)}</small>}
          </span>
          <span className="vlook__view" aria-hidden="true">{t('View look', locale)}</span>
        </button>
      ))}
    </div>
    <LookbookLightbox active={active} origin={origin} locale={locale} onClose={() => setActive(null)} />
  </>;
}
