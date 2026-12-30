'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Service, ServiceCategoryRow } from '@/lib/supabase/types';
import { ImgSlot } from '@/components/site/img-slot';
import { Icon } from '@/components/ui/icon';
import { money } from '@/lib/format';
import { AUDIENCES, suits, type Audience } from '@/lib/service-audience';
import { categoryThumb, servicePhoto } from '@/lib/service-photo';
import { durationLabel } from '@/lib/i18n/duration';
import { SalonMascots } from './salon-corner';
import { t } from '@/lib/i18n/translations';
import { useDragScroll } from '@/lib/use-drag-scroll';
import { SortMenu, type Sort } from './sort-menu';

/** What they were looking at, so coming back to this step finds it as they left it. */
export type ServiceView = { query: string; who: Audience; sort: Sort; top: number };

const VIEW = 'vero-book-view'; // rows or cards, remembered on this device

const photoOf = (s: Service) => { const p = servicePhoto(s); return p.type === 'img' ? p.src : ''; };

/**
 * Step 1: every service in one list with a heading per category, so people can
 * pick from several without anything being hidden. The categories jump to their
 * part of the list, and the highlighted one follows as they scroll.
 */
export function StepService({ services, categories, selectedIds, onSelect, view, onLeave, children, locale = 'en' }: {
  services: Service[];
  categories: Pick<ServiceCategoryRow, 'slug' | 'name' | 'image_url'>[];
  selectedIds: string[];
  onSelect: (id: string) => void;
  /** from the last visit to this step */
  view?: ServiceView;
  onLeave?: (view: ServiceView) => void;
  /** shown under the list */
  children?: ReactNode;
  locale?: string;
}) {
  const [query, setQuery] = useState(view?.query ?? '');
  const [who, setWho] = useState<Audience>(view?.who ?? 'both');
  const [sort, setSort] = useState<Sort>(view?.sort ?? 'salon');
  const [cards, setCards] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { setCards(localStorage.getItem(VIEW) === 'cards'); } catch {} }, []);
  const [at, setAt] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const cats = useRef<HTMLDivElement>(null);
  useDragScroll(cats);
  const jumping = useRef(0); // timer: the highlight stays on the category just tapped while the list moves there

  const top = useRef(view?.top ?? 0);
  const leave = useRef(() => {});
  useEffect(() => { leave.current = () => onLeave?.({ query, who, sort, top: top.current }); });
  useEffect(() => {
    // after the step's own scroll to the top, and once rows or cards are known
    const to = top.current;
    const id = to > 0 ? requestAnimationFrame(() => { frame().scroller.scrollTop = to; }) : 0;
    return () => { cancelAnimationFrame(id); leave.current(); };
  }, []);

  const q = query.trim().toLocaleLowerCase();
  const order: Record<Sort, (a: Service, b: Service) => number> = {
    salon: () => 0,
    cheap: (a, b) => a.price_lkr - b.price_lkr,
    dear: (a, b) => b.price_lkr - a.price_lkr,
    quick: (a, b) => a.duration_min - b.duration_min,
    name: (a, b) => t(a.name, locale).localeCompare(t(b.name, locale), locale),
  };
  const groups = categories.map((c) => {
    const all = services.filter((s) => s.category === c.slug), items = all.filter((s) => suits(s, who)).sort(order[sort]);
    return {
      ...c, any: items.length > 0,
      items: q ? items.filter((s) => `${s.name} ${s.description ?? ''} ${t(s.name, locale)} ${t(s.description ?? '', locale)}`.toLocaleLowerCase().includes(q)) : items,
      photo: categoryThumb(c.slug, c.image_url) ?? (all[0] ? photoOf(all[0]) : ''),
      picked: all.filter((s) => selectedIds.includes(s.id)).length,
    };
  }).filter((g) => g.any);
  const found = groups.filter((g) => g.items.length > 0);
  const current = found.find((g) => g.slug === at) ?? found[0];

  // on phones the categories slide: keep the current one in view
  useEffect(() => {
    const bar = cats.current, mine = bar?.querySelector<HTMLElement>('[aria-current]');
    if (bar && mine) bar.scrollTo?.({ left: mine.offsetLeft - (bar.clientWidth - mine.offsetWidth) / 2, behavior: 'smooth' });
  }, [current?.slug]);

  /** What scrolls: the list, or on short screens the whole step (with the categories stuck above the list). */
  function frame() {
    const box = list.current!;
    const scroller = getComputedStyle(box).overflowY === 'visible' ? box.closest<HTMLElement>('.vbk__main') ?? box : box;
    const bar = scroller === box ? null : box.parentElement!.querySelector<HTMLElement>('.vbk__cats');
    const stuck = bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0;
    return { scroller, top: scroller.getBoundingClientRect().top + stuck, parts: [...box.querySelectorAll<HTMLElement>('[data-category]')] };
  }

  function jump(slug: string) {
    const { scroller, top, parts } = frame();
    const part = parts.find((p) => p.dataset.category === slug);
    if (!part) return;
    setAt(slug);
    window.clearTimeout(jumping.current);
    jumping.current = window.setTimeout(() => { jumping.current = 0; }, 700);
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo?.({ top: scroller.scrollTop + part.getBoundingClientRect().top - top, behavior: still ? 'auto' : 'smooth' });
  }

  function show(on: boolean) {
    setCards(on);
    try { localStorage.setItem(VIEW, on ? 'cards' : 'rows'); } catch {}
    if (at) requestAnimationFrame(() => jump(at)); // rows and cards differ in height: stay in the same category
  }

  useEffect(() => {
    const box = list.current?.closest<HTMLElement>('.vbk__main');
    if (!box) return;
    const follow = () => {
      if (!list.current) return;
      const { scroller, top: edge, parts } = frame();
      top.current = scroller.scrollTop;
      if (jumping.current) return;
      const end = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
      const part = end ? parts.at(-1) : parts.filter((p) => p.getBoundingClientRect().top <= edge + 60).at(-1) ?? parts[0];
      if (part) setAt(part.dataset.category!);
    };
    box.addEventListener('scroll', follow, { capture: true, passive: true }); // capture: the list's own scrolling too
    return () => box.removeEventListener('scroll', follow, { capture: true });
  }, []);

  return (
    <>
      <label className="vbk__search">
        <span className="sr-only">{t('Find a service', locale)}</span><Icon name="search" size={18} />
        <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setAt(null); }} placeholder={t('Search cuts, colour, care…', locale)} />
      </label>
      <div className="vbk__who" role="group" aria-label={t('Who is it for?', locale)}>
        {AUDIENCES.map((a) => <button key={a.id} type="button" aria-pressed={who === a.id} onClick={() => { setWho(a.id); setAt(null); }}><Icon name={a.icon} size={18} />{t(a.label, locale)}</button>)}
      </div>
      <div className="vbk__pick">
        <div className="vbk__cats" ref={cats} role="group" aria-label={t('Service category', locale)}>
          {groups.map((g) => (
            <button key={g.slug} type="button" aria-current={g === current ? 'true' : undefined} disabled={g.items.length === 0} onClick={() => jump(g.slug)}>
              <span className="vbk__cat-photo" aria-hidden="true"><ImgSlot src={g.photo} alt="" priority sizes="max(320px, 17vw)" /></span>
              <span className="vbk__cat-name">{t(g.name, locale)}</span>
              {g.picked > 0 && <i>{g.picked}</i>}
            </button>
          ))}
        </div>
        <SalonMascots />
        {/* a new filter or search starts at the top */}
        <div className="vbk__list" ref={list} key={`${who} ${q}`}>
          {found.map((g) => (
            <section key={g.slug} data-category={g.slug} aria-labelledby={`vbk-cat-${g.slug}`}>
              <h4 id={`vbk-cat-${g.slug}`}>{t(g.name, locale)}</h4>
              <ul className={`vbk__services${cards ? ' is-cards' : ''}`}>
                {g.items.map((s) => {
                  const on = selectedIds.includes(s.id);
                  return (
                    <li key={s.id}>
                      <button type="button" className="vbk__service" aria-pressed={on} onClick={() => onSelect(s.id)}>
                        <span className="vbk__item-photo" aria-hidden="true"><ImgSlot src={photoOf(s)} alt="" sizes={cards ? '(max-width: 599px) 60vw, 420px' : '260px'} /></span>
                        <span className="vbk__tick" aria-hidden="true"><Icon name={on ? 'check' : 'plus'} size={16} /></span>
                        <span className="vbk__name"><b>{t(s.name, locale)}</b>{s.description && <small>{t(s.description, locale)}</small>}</span>
                        <span className="vbk__cost"><b>{money(s.price_lkr)}</b><small>{durationLabel(s.duration_min, locale)}</small></span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {found.length === 0 && (
            <div className="vbk__none">
              <p>{t('No services found', locale)}</p>
              <button type="button" className="home-btn home-btn--ghost" onClick={() => { setQuery(''); setWho('both'); }}>{t('Clear filters', locale)}</button>
            </div>
          )}
          {children}
        </div>
        {/* level with the first heading, at the right */}
        {found.length > 0 && (
          <div className="vbk__tools">
            <SortMenu value={sort} onChange={setSort} locale={locale} />
            <div className="vbk__view" role="group" aria-label={t('How to show the services', locale)}>
              <button type="button" aria-pressed={!cards} aria-label={t('Rows', locale)} title={t('Rows', locale)} onClick={() => show(false)}><Icon name="rows" size={19} /></button>
              <button type="button" aria-pressed={cards} aria-label={t('Cards with photos', locale)} title={t('Cards with photos', locale)} onClick={() => show(true)}><Icon name="grid" size={18} /></button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
