'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ImgSlot } from '@/components/site/img-slot';
import { LookVideo } from '@/components/site/look-video';
import { LookbookLightbox } from '@/components/site/lookbook-lightbox';
import { Icon } from '@/components/ui/icon';
import { looksOf, type LookCategory } from '@/lib/look-categories';
import type { GalleryItem } from '@/lib/supabase/types';
import { t } from '@/lib/i18n/translations';
import { useDragScroll } from '@/lib/use-drag-scroll';

/**
 * Where each photo goes on a phone, in steps of the grid (--r: first step, --s:
 * how many, --c: column). One wide photo, then four of mixed heights, and so on;
 * a photo that would stand alone next to a gap is wide too.
 */
function phoneCells(count: number) {
  const cells: { r: number; s: number; c: string }[] = [];
  let r = 3; // after the title and the filter
  const wide = () => { cells.push({ r, s: 27, c: '1 / -1' }); r += 27; };
  while (cells.length < count) {
    wide();
    const left = count - cells.length;
    if (left >= 4) { cells.push({ r, s: 18, c: '1' }, { r, s: 13, c: '2' }, { r: r + 18, s: 13, c: '1' }, { r: r + 13, s: 18, c: '2' }); r += 31; }
    else if (left >= 2) { cells.push({ r, s: 16, c: '1' }, { r, s: 16, c: '2' }); r += 16; }
  }
  return { cells, end: r };
}

/** Give the photos that stay a name while the filter changes, so the browser glides them to their new places. */
function nameLooks(wall: HTMLElement, on: boolean) {
  wall.querySelectorAll<HTMLElement>('[data-look]').forEach((el) => { el.style.viewTransitionName = on ? `look-${el.dataset.look}` : ''; el.style.setProperty('view-transition-class', on ? 'look' : ''); });
  // these lie over the photos and have to stay there
  document.querySelectorAll<HTMLElement>('.wa-fab, .vwall__tags, .vnav').forEach((el, n) => { el.style.viewTransitionName = on ? `look-over-${n}` : ''; el.style.setProperty('view-transition-class', on ? 'look' : ''); });
}

/**
 * The lookbook as one wall of photos, with the page title and the filter as
 * the first tile: the lookbook categories, each with its picture (its first look
 * when it has none). Three columns whose photos stretch so every column ends on the same
 * line. On phones the filter is a row of round portraits that stays under the
 * bar, over a wall of wide and small photos, and the video in view plays. A photo opens the shared popup. Styles: look-wall.css.
 */
export function LookWall({ items, categories, locale, children }: { items: GalleryItem[]; categories: LookCategory[]; locale: string; children: ReactNode }) {
  const wall = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  useDragScroll(chips);
  const [tag, setTag] = useState<string | null>(null);
  const [moved, setMoved] = useState(false);
  const [over, setOver] = useState<string | null>(null); // the look under the mouse: its video plays
  const [near, setNear] = useState<string | null>(null); // phones: the look in the middle of the screen
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  const choices = categories.map((c) => ({ label: c.name, picture: c.image_url, looks: looksOf(c.name, items) })).filter((c) => c.looks.length > 0);
  const shown = choices.find((c) => c.label === tag)?.looks ?? items;
  // the title tile takes room in the first column, so the photos start from the second
  const columns: { item: GalleryItem; n: number }[][] = [[], [], []];
  shown.forEach((item, n) => columns[(n + 1) % 3]!.push({ item, n }));

  const phone = phoneCells(shown.length);

  useEffect(() => {
    if (!wall.current || typeof IntersectionObserver === 'undefined' || !window.matchMedia('(max-width: 599px)').matches) return;
    // a thin band across the middle of the screen: whatever video is there plays
    const watch = new IntersectionObserver((all) => all.forEach((e) => {
      const id = (e.target as HTMLElement).dataset.look!;
      setNear((now) => (e.isIntersecting ? id : now === id ? null : now));
    }), { rootMargin: '-45% 0px -45% 0px' });
    wall.current.querySelectorAll('[data-look]:has(video)').forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [tag]);

  const choose = (x: string | null) => {
    if (x === tag) return;
    const el = wall.current;
    const change = () => {
      flushSync(() => { setTag(x); setMoved(true); });
      // phones, further down: the new photos start at the top
      if (chips.current && getComputedStyle(chips.current).position === 'sticky') window.scrollTo({ top: 0, behavior: 'instant' });
    };
    if (!el || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
    nameLooks(el, true);
    const done = () => { if (wall.current) nameLooks(wall.current, false); };
    document.startViewTransition(() => { change(); nameLooks(el, true); }).finished.then(done, done);
  };
  const open = (item: GalleryItem, from: HTMLElement) => { setOrigin(from); setActive(item); };

  return (
    <>
      <div className={`vwall${shown.length < 3 ? ' is-few' : ''}`} ref={wall} style={{ '--end': phone.end } as CSSProperties}>
        {columns.map((col, c) => (c === 0 || col.length > 0) && (
          <div className="vwall__col" key={c}>
            {c === 0 && (
              <header className="vwall__intro">
                {children}
                {choices.length > 1 && (
                  <div className="vwall__tags" role="group" aria-label={t('Filter looks', locale)} ref={chips}>
                    <button type="button" aria-pressed={tag === null} onClick={() => choose(null)}>
                      <span aria-hidden="true" className="is-all"><Icon name="grid" size={26} /></span>{t('All looks', locale)}
                    </button>
                    {choices.map((c) => (
                      <button key={c.label} type="button" aria-pressed={tag === c.label} onClick={() => choose(c.label)}>
                        <span aria-hidden="true" className={c.picture ? undefined : 'is-look'}><ImgSlot src={c.picture || c.looks[0]!.image_url} alt="" sizes="96px" /></span>{t(c.label, locale)}
                      </button>
                    ))}
                  </div>
                )}
              </header>
            )}
            {col.map(({ item, n }) => (
              <button type="button" className={`vwall__look${phone.cells[n]!.s === 27 ? ' is-wide' : ''}`} key={item.id} data-look={item.id} style={{ order: n + 1, '--r': phone.cells[n]!.r, '--s': phone.cells[n]!.s, '--c': phone.cells[n]!.c } as CSSProperties} aria-label={`${t('View look', locale)}: ${t(item.title, locale)}`}
                onMouseEnter={() => setOver(item.id)} onMouseLeave={() => setOver(null)} onClick={(e) => open(item, e.currentTarget)}>
                {/* after a filter the photos are in the browser already: show them at once */}
                <ImgSlot src={item.image_url} alt={t(item.title, locale)} priority={moved || n < 2} eager={n < 5} sizes={`(max-width: 599px) ${phone.cells[n]!.s === 27 ? '100vw' : '60vw'}, (max-width: 767px) 48vw, 32vw`} />
                {item.video_url && <><LookVideo src={item.video_url} play={(over === item.id || near === item.id) && !active} /><span className="vwall__play" aria-hidden="true" /></>}
                <span className="vwall__cap"><b>{t(item.title, locale)}</b>{item.category && <small>{t(item.category, locale)}</small>}<Icon name="plus" size={18} /></span>
              </button>
            ))}
          </div>
        ))}
        {items.length === 0 && <p className="vwall__none">{t('New looks will appear here soon.', locale)}</p>}
      </div>
      <LookbookLightbox active={active} origin={origin} locale={locale} onClose={() => setActive(null)} />
    </>
  );
}
