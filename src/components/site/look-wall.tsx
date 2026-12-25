'use client';
import { useState, type ReactNode } from 'react';
import { ImgSlot } from '@/components/site/img-slot';
import { LookbookLightbox } from '@/components/site/lookbook-lightbox';
import { Icon } from '@/components/ui/icon';
import type { GalleryItem } from '@/lib/supabase/types';
import { t } from '@/lib/i18n/translations';

/**
 * The lookbook as one wall of photos, with the page title and its filters as
 * the first tile. Three columns whose photos stretch so every column ends on
 * the same line; phones get two columns under the title. A photo opens the
 * shared popup. Styles: pages.css (.vwall).
 */
export function LookWall({ items, locale, children }: { items: GalleryItem[]; locale: string; children: ReactNode }) {
  const [tag, setTag] = useState<string | null>(null);
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const tags = [...new Set(items.map((i) => i.tag).filter(Boolean))];
  const shown = tag ? items.filter((i) => i.tag === tag) : items;
  // the title tile takes room in the first column, so the photos start from the second
  const columns: { item: GalleryItem; n: number }[][] = [[], [], []];
  shown.forEach((item, n) => columns[(n + 1) % 3]!.push({ item, n }));

  return (
    <div className={`vwall${shown.length < 3 ? ' is-few' : ''}`}>
      {columns.map((col, c) => (c === 0 || col.length > 0) && (
        <div className="vwall__col" key={c}>
          {c === 0 && (
            <header className="vwall__intro">
              {children}
              <div className="vwall__tags" role="group" aria-label={t('Filter looks', locale)}>
                <button type="button" aria-pressed={tag === null} onClick={() => setTag(null)}>{t('All looks', locale)}</button>
                {tags.map((x) => <button key={x} type="button" aria-pressed={tag === x} onClick={() => setTag(x)}>{t(x, locale)}</button>)}
              </div>
            </header>
          )}
          {col.map(({ item, n }) => (
            <button type="button" className="vwall__look" key={`${tag ?? 'all'}-${item.id}`} style={{ order: n + 1 }} aria-label={`${t('View look', locale)}: ${t(item.title, locale)}`}
              onClick={(e) => { setOrigin(e.currentTarget); setActive(item); }}>
              <ImgSlot src={item.image_url} alt={t(item.title, locale)} priority={n < 2} sizes="(max-width: 767px) 48vw, 32vw" />
              {item.video_url && <span className="vwall__play" aria-hidden="true" />}
              <span className="vwall__cap"><b>{t(item.title, locale)}</b>{item.category && <small>{t(item.category, locale)}</small>}<Icon name="plus" size={18} /></span>
            </button>
          ))}
        </div>
      ))}
      {items.length === 0 && <p className="vwall__none">{t('New looks will appear here soon.', locale)}</p>}
      <LookbookLightbox active={active} origin={origin} locale={locale} onClose={() => setActive(null)} />
    </div>
  );
}
