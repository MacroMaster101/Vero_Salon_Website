'use client';
import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SortMenu, type Sort } from '@/components/booking/sort-menu';
import { ImgSlot } from '@/components/site/img-slot';
import { SalonWays, useSalon } from '@/components/site/salon-choice';
import { VisitScene } from '@/components/site/visit-scene';
import { Icon } from '@/components/ui/icon';
import { AUDIENCES, suits, type Audience } from '@/lib/service-audience';
import { servicePhoto } from '@/lib/service-photo';
import { money } from '@/lib/format';
import { durationLabel as duration } from '@/lib/i18n/duration';
import { t } from '@/lib/i18n/translations';
import { useCentreSlider } from '@/lib/use-centre-slider';
import { useDragScroll } from '@/lib/use-drag-scroll';
import type { Service, ServiceCategoryRow } from '@/lib/supabase/types';

const VIEW = 'vero-book-view'; // rows or cards, remembered on this device (the booking page shares it)

const photoOf = (s: Service) => { const p = servicePhoto(s); return p.type === 'img' ? p.src : ''; };

/**
 * The price list. Tall photo panels choose the category (/services?c=hair, so
 * the menu can link to one), the open one wider; on phones they are a ring to
 * slide, with the open one in the middle. A search looks through all of them. The services show as rows or as photo cards. Tapping a service
 * adds it to "Your visit", which totals the price and time and opens the
 * booking with those services already picked. On desktop a drawn corner of
 * the salon moves under the visit; on phones and tablets a
 * small button opens the same card in a pop-up. Styles: price-list.css.
 */
export function PriceList({ services, categories, locale }: { services: Service[]; categories: ServiceCategoryRow[]; locale: string }) {
  const [query, setQuery] = useState('');
  const [aud, setAud] = useState<Audience>('both');
  const [picked, setPicked] = useState<string[]>([]);
  const [cleared, setCleared] = useState<string[]>([]); // what "Clear all" took away, for Undo
  const [open, setOpen] = useState(false); // the pop-up with the visit, below 1200px
  const [sort, setSort] = useState<Sort>('salon');
  const [asCards, setAsCards] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { setAsCards(localStorage.getItem(VIEW) === 'cards'); } catch {} }, []);
  const show = (on: boolean) => { setAsCards(on); try { localStorage.setItem(VIEW, on ? 'cards' : 'rows'); } catch {} };
  const wanted = useSearchParams().get('c');
  const searching = query.trim() !== '';

  const groups = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return categories.filter((c) => c.is_active).map((c) => ({
      ...c,
      items: services.filter((s) => s.category === c.slug
        && suits(s, aud)
        && `${s.name} ${s.description ?? ''} ${t(s.name, locale)} ${t(s.description ?? '', locale)}`.toLocaleLowerCase().includes(q)),
    })).filter((c) => c.items.length > 0);
  }, [categories, services, aud, query, locale]);

  // every category with something in it gets a card; a filter that empties one leaves the card in place
  const cards = categories.filter((c) => c.is_active).map((c) => {
    const all = services.filter((s) => s.category === c.slug);
    return { ...c, count: all.length, from: Math.min(...all.map((s) => s.price_lkr)), photo: c.image_url || (all[0] ? photoOf(all[0]) : '') };
  }).filter((c) => c.count > 0);
  const current = cards.find((c) => c.slug === wanted)?.slug ?? cards[0]?.slug;
  // phones: sliding a card to the middle opens it. The list is already here, so only the address changes.
  const cats = useRef<HTMLElement>(null);
  useDragScroll(cats);
  useCentreSlider(cats, Math.max(0, cards.findIndex((c) => c.slug === current)), cards.length, (i) => {
    setQuery('');
    window.history.replaceState(null, '', `/services?c=${cards[i]!.slug}`);
  });
  // when the filter leaves nothing in this category, show what it does have elsewhere
  const all = searching || !groups.some((g) => g.slug === current);
  const visible = all ? groups : groups.filter((g) => g.slug === current);

  // a category with only a service or two also shows the packages that have them
  const few = !all && (visible[0]?.items.length ?? 9) < 3 ? visible[0] : null;
  const include = few ? services.filter((s) => s.category !== few.slug && suits(s, aud) && few.items.some((f) => s.name.includes(f.name.replace(/ only$/i, '')))) : [];

  const chosen = picked.map((id) => services.find((s) => s.id === id)).filter((s): s is Service => !!s);
  const total = chosen.reduce((n, s) => n + s.price_lkr, 0);
  const minutes = chosen.reduce((n, s) => n + s.duration_min, 0);
  const slugs = chosen.map((s) => s.slug);
  const { salons, choose } = useSalon();
  // services added make it a booking: the salon that takes them is chosen, and SalonWays locks the other
  const goOnline = () => { const online = salons.find((x) => x.onlineBooking); if (online) choose(online.id); };
  const toggle = (id: string) => {
    if (picked.length === 0) goOnline();
    setCleared([]);
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const clear = () => { setCleared(picked); setPicked([]); };

  const order: Record<Sort, (a: Service, b: Service) => number> = {
    salon: () => 0,
    cheap: (a, b) => a.price_lkr - b.price_lkr,
    dear: (a, b) => b.price_lkr - a.price_lkr,
    quick: (a, b) => a.duration_min - b.duration_min,
    name: (a, b) => t(a.name, locale).localeCompare(t(b.name, locale), locale),
  };
  const list = (items: Service[]) => (
    <ul className={asCards ? 'is-cards' : undefined}>
      {[...items].sort(order[sort]).map((s) => {
        const on = picked.includes(s.id);
        return (
          <li key={s.id}>
            <button type="button" className={`vprice__row${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(s.id)}>
              <span className="vprice__item-photo" aria-hidden="true"><ImgSlot src={photoOf(s)} alt="" sizes={asCards ? '(max-width: 767px) 50vw, 420px' : '240px'} /></span>
              <span className="vprice__name"><b>{t(s.name, locale)}</b>{s.description && <small>{t(s.description, locale)}</small>}</span>
              <span className="vprice__cost"><b>{money(s.price_lkr)}</b><small>{duration(s.duration_min, locale)}</small></span>
              <span className="vprice__tick" aria-hidden="true"><Icon name={on ? 'check' : 'plus'} size={17} /></span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  const countLabel = t(chosen.length === 1 ? '{count} service' : '{count} services', locale).replace('{count}', String(chosen.length));
  // the same card beside the list and in the pop-up; `shut` is the pop-up's X
  const visit = (shut?: ReactNode) => (
    <>
      <div className="vprice__top">
        <h2>{t('Your visit', locale)}</h2>
        {chosen.length > 0
          ? <button type="button" onClick={clear}>{t('Clear all', locale)}</button>
          : cleared.length > 0 && <button type="button" onClick={() => { goOnline(); setPicked(cleared); setCleared([]); }}>{t('Undo', locale)}</button>}
        {shut}
      </div>
      {chosen.length === 0 ? <p className="vprice__hint">{t('Tap any service to add it here and see your total.', locale)}</p> : (
        <>
          <ul>
            {chosen.map((s) => <li key={s.id}><span>{t(s.name, locale)}</span><b>{money(s.price_lkr)}</b><button type="button" onClick={() => toggle(s.id)} aria-label={`${t('Remove', locale)}: ${t(s.name, locale)}`}><Icon name="xmark" size={14} /></button></li>)}
          </ul>
          <p className="vprice__total" aria-live="polite"><b>{money(total)}</b><small>{countLabel}, {duration(minutes, locale)}</small></p>
        </>
      )}
      <SalonWays slugs={slugs} names={chosen.map((s) => s.name)} minutes={minutes} needsPick={chosen.length === 0} />
    </>
  );

  return (
    <div className={`vprice${chosen.length ? ' has-visit' : ''}`}>
      <nav className="vprice__cats" ref={cats} aria-label={t('Service category', locale)}>
        {cards.map((c) => {
          const on = !all && c.slug === current;
          return (
            <Link key={c.slug} href={`/services?c=${c.slug}`} scroll={false} replace className={on ? 'is-on' : undefined} aria-current={on ? 'true' : undefined} onClick={() => { setQuery(''); }}>
              <span className="vprice__bg"><ImgSlot src={c.photo} alt="" priority sizes="(max-width: 767px) 75vw, max(800px, 42vw)" /></span>
              <span className="vprice__cat"><b>{t(c.name, locale)}</b><small>{t('From {price}', locale).replace('{price}', money(c.from))}</small></span>
              <i>{t(c.count === 1 ? '{count} service' : '{count} services', locale).replace('{count}', String(c.count))}</i>
            </Link>
          );
        })}
      </nav>

      <div className="vprice__tools">
        <label className="vprice__search">
          <span className="sr-only">{t('Find a service', locale)}</span><Icon name="search" size={18} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search cuts, colour, care…', locale)} />
        </label>
        <div className="vprice__aud" role="group" aria-label={t('Who is this for', locale)}>
          {AUDIENCES.map((a) => <button key={a.id} type="button" aria-pressed={aud === a.id} onClick={() => setAud(a.id)}><Icon name={a.icon} size={17} />{t(a.label, locale)}</button>)}
        </div>
      </div>

      <div className="vprice__list">
        {/* level with the first heading, at the right */}
        {visible.length > 0 && (
          <div className="vprice__show">
            <SortMenu value={sort} onChange={setSort} locale={locale} />
            <div className="vbk__view" role="group" aria-label={t('How to show the services', locale)}>
              <button type="button" aria-pressed={!asCards} aria-label={t('Rows', locale)} title={t('Rows', locale)} onClick={() => show(false)}><Icon name="rows" size={19} /></button>
              <button type="button" aria-pressed={asCards} aria-label={t('Cards with photos', locale)} title={t('Cards with photos', locale)} onClick={() => show(true)}><Icon name="grid" size={18} /></button>
            </div>
          </div>
        )}
        {visible.map((g) => (
          <section key={g.slug} id={g.slug} className="vprice__group" aria-labelledby={`h-${g.slug}`}>
            <header><h2 id={`h-${g.slug}`}>{t(g.name, locale)}</h2>{g.note && <p>{t(g.note, locale)}</p>}</header>
            {list(g.items)}
            {g.slug === 'beauty' && <Link className="vprice__bridal" href="/bridal">{t('Getting married? See bride and groom', locale)}<Icon name="chevron" size={16} /></Link>}
          </section>
        ))}
        {include.length > 0 && (
          <section className="vprice__group" aria-labelledby="h-include">
            <header><h2 id="h-include">{t('Packages that include it', locale)}</h2></header>
            {list(include)}
          </section>
        )}
        {visible.length === 0 && (
          <div className="vprice__none">
            <h2>{t('No services found', locale)}</h2>
            <p>{t('Try another word, or show everything again.', locale)}</p>
            <button type="button" className="home-btn home-btn--ghost" onClick={() => { setQuery(''); setAud('both'); }}>{t('Clear filters', locale)}</button>
          </div>
        )}
        <section className="vprice__walk">
          <div className="vprice__walk-photo"><ImgSlot src="/images/visit/walkin-m.webp" alt={t('A stylist welcoming a guest at the door', locale)} sizes="(max-width: 767px) 92vw, max(260px, 14vw)" /></div>
          <div>
            <h2>{t('No booking? Just walk in', locale)}</h2>
            <p>{t('Every service here is also for walk-ins, at Pasyala and Kaleliya, any day from 10 AM to midnight.', locale)}</p>
            <Link className="home-btn home-btn--ghost" href="/visit"><Icon name="pin" size={16} />{t('Find a salon', locale)}</Link>
          </div>
        </section>
      </div>

      <aside className="vprice__side" aria-label={t('Your visit', locale)}>
        <VisitScene category={visible[0]?.slug ?? current} />
        <div className="vprice__visit">{visit()}</div>
      </aside>

      {/* below 1200px the visit stays out of the way behind this button */}
      {chosen.length > 0 && (
        <button type="button" className="vprice__open" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <i key={chosen.length} aria-hidden="true">{chosen.length}</i>
          <span><b>{t('Your visit', locale)}</b><small><span className="sr-only">{countLabel}, </span>{money(total)}</small></span>
          <Icon name="chevron" size={16} />
        </button>
      )}
      {open && <VisitSheet label={t('Your visit', locale)} onClose={() => setOpen(false)}>{visit(
        <button type="button" className="vsalons__x" aria-label={t('Close', locale)} onClick={() => setOpen(false)}><Icon name="xmark" size={18} /></button>,
      )}</VisitSheet>}
    </div>
  );
}

/** The visit in a pop-up: a sheet from the bottom on phones. Styles: .vsalons in salon-choice.css, and price-list.css. */
function VisitSheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (!box.current!.open) box.current!.showModal();
    // from 1200px the visit is beside the list
    const wide = window.matchMedia('(min-width: 1200px)');
    const shut = () => close();
    wide.addEventListener('change', shut);
    return () => wide.removeEventListener('change', shut);
  }, []);
  return (
    // a click beside the panel lands on the dialog itself; a link inside leads away, so it closes too
    <dialog className="vsalons vprice__sheet" ref={box} aria-label={label} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest('a')) onClose(); }}>
      <div className="vprice__visit">{children}</div>
    </dialog>
  );
}
