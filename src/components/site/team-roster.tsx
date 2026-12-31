'use client';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import { BookLink } from '@/components/site/book-button';
import { ImgSlot } from '@/components/site/img-slot';
import { useSalon } from '@/components/site/salon-choice';
import { ToolArt } from '@/components/site/splash-tools';
import { Icon } from '@/components/ui/icon';
import { stylistAbout, stylistAvatarSrc, stylistTools } from '@/lib/stylist-card';
import { bookableOnline, worksAt } from '@/lib/stylist-location';
import type { Stylist } from '@/lib/supabase/types';
import { t } from '@/lib/i18n/translations';

type Place = 'all' | 'pasyala' | 'kaleliya';
const PLACES: { id: Place; label: string }[] = [{ id: 'all', label: 'Both salons' }, { id: 'pasyala', label: 'Pasyala' }, { id: 'kaleliya', label: 'Kaleliya' }];
const PLACE_LABEL: Record<string, string> = { pasyala: 'Pasyala', kaleliya: 'Kaleliya', both: 'Pasyala & Kaleliya' };
const AUTO_MS = 4500; // the next person comes forward by themselves
const HOLD_MS = 9000; // the chosen one stays this long after someone touched the row
const useBrowserLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const HOVER_MS = 140; // the pointer has to rest on someone, not just pass over

/** Rows of up to five people; a bigger team goes four to a row. */
const inRows = (people: Stylist[]) => {
  const size = people.length <= 5 ? 5 : 4;
  return Array.from({ length: Math.ceil(people.length / size) }, (_, i) => people.slice(i * size, i * size + size));
};

/** Below 1024px the row is a deck that slides sideways. */
const isDeck = (el: HTMLElement | null) => !!el && el.scrollWidth > el.clientWidth + 1;
const stepOf = (cards: HTMLElement[]) => (cards.length > 1 ? cards[1]!.offsetLeft - cards[0]!.offsetLeft : cards[0]?.offsetWidth ?? 1);

/**
 * The team standing side by side. The one you point at, focus or tap opens into
 * a wide card: photo, what they do best, where they work and how to see them.
 * Left alone, the next person comes forward every few seconds.
 * On phones the same cards are an endless deck to swipe. Styles: team-page.css.
 */
export function TeamRoster({ stylists, locale, title }: { stylists: Stylist[]; locale: string; title: ReactNode }) {
  const [place, setPlace] = useState<Place>('all');
  const [picked, setPicked] = useState<string | null>(null);
  const resting = useRef<number | undefined>(undefined);
  const { salons } = useSalon();
  const shown = stylists.filter((s) => place === 'all' || worksAt(s, place));
  const current = shown.find((s) => s.id === picked) ?? shown[0];

  // ── By themselves, one after another; not while someone points at or tabs through the row ──
  const row = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const held = useRef<number | undefined>(undefined); // a timer while the chosen one is kept open
  const next = shown[(shown.findIndex((s) => s.id === current?.id) + 1) % shown.length]?.id;
  const onward = useRef(() => {}); // slides the phone's deck on by one
  useEffect(() => {
    if (busy || !next || next === current?.id) return;
    const id = window.setInterval(() => {
      const box = row.current?.getBoundingClientRect();
      const seen = !!box && box.bottom > 200 && box.top < window.innerHeight - 200;
      if (held.current !== undefined || document.hidden || !seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (isDeck(row.current)) onward.current(); else setPicked(next);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [busy, next, current?.id]);
  useEffect(() => () => { window.clearTimeout(held.current); window.clearTimeout(resting.current); }, []);
  function hold() {
    window.clearTimeout(held.current);
    held.current = window.setTimeout(() => { held.current = undefined; }, HOLD_MS);
  }

  // ── Phones: an endless deck. The people are there three times; once a swipe comes to
  //    rest on a copy, the deck jumps to the same person in the middle set, unseen. ──
  const touching = useRef(false);
  const rest = useRef<number | undefined>(undefined);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const ids = shown.map((s) => s.id).join();

  /** Tilts every card by how far it is from the middle, and says who is there. */
  function pose() {
    const deck = row.current;
    if (!deck || !isDeck(deck)) return null;
    const cards = [...deck.querySelectorAll<HTMLElement>('[data-who]')];
    const step = stepOf(cards), middle = deck.scrollLeft + deck.clientWidth / 2;
    const away = cards.map((c) => (c.offsetLeft + c.offsetWidth / 2 - middle) / step);
    cards.forEach((c, i) => c.style.setProperty('--away', Math.max(-1, Math.min(1, away[i]!)).toFixed(3)));
    const near = away.reduce((best, d, i) => (Math.abs(d) < Math.abs(away[best]!) ? i : best), 0);
    return { deck, cards, step, near, off: away[near]! };
  }
  function swiped() {
    const now = pose();
    if (!now) return;
    setPicked(now.cards[now.near]!.dataset.who ?? null);
    window.clearTimeout(rest.current);
    rest.current = window.setTimeout(settle, 130);
  }
  function settle() {
    const now = pose();
    if (!now || touching.current || drag.current) return;
    now.deck.style.scrollSnapType = '';
    const set = Math.floor(now.near / shown.length);
    if (now.cards.length > shown.length && set !== 1 && Math.abs(now.off) < .05) {
      now.deck.scrollTo({ left: now.deck.scrollLeft + (1 - set) * shown.length * now.step, behavior: 'instant' });
      pose();
    }
  }
  function slide(by: number) {
    const now = pose();
    if (now) now.deck.scrollTo({ left: now.deck.scrollLeft + (now.off + by) * now.step, behavior: 'smooth' });
  }
  useEffect(() => { onward.current = () => slide(1); });
  // start on the first person of the middle set; again when the salon or the screen changes
  useBrowserLayout(() => {
    const deck = row.current;
    if (!deck) return;
    let width = 0;
    const centre = () => {
      if (deck.clientWidth === width) return;
      width = deck.clientWidth;
      if (!isDeck(deck)) return;
      const cards = [...deck.querySelectorAll<HTMLElement>('[data-who]')], first = cards[Math.floor(cards.length / 3)];
      if (first) deck.scrollTo({ left: first.offsetLeft + first.offsetWidth / 2 - width / 2, behavior: 'instant' });
      pose();
    };
    centre();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(centre);
    watch.observe(deck);
    return () => { watch.disconnect(); window.clearTimeout(rest.current); };
  }, [ids]);

  /** A mouse can drag the deck as a finger does. */
  function grab(e: PointerEvent<HTMLDivElement>) {
    hold();
    const deck = row.current;
    if (e.pointerType !== 'mouse' || e.button !== 0 || !deck || !isDeck(deck)) return;
    const from = { x: e.clientX, left: deck.scrollLeft, moved: false as boolean };
    drag.current = from;
    const move = (m: globalThis.PointerEvent) => {
      if (Math.abs(m.clientX - from.x) > 6) { from.moved = true; deck.style.scrollSnapType = 'none'; }
      if (from.moved) deck.scrollLeft = from.left - (m.clientX - from.x);
    };
    const drop = (m: globalThis.PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', drop);
      const by = from.x - m.clientX, now = pose();
      if (from.moved && now) deck.scrollTo({ left: from.left + (Math.abs(by) > 40 ? Math.sign(by) * Math.max(1, Math.round(Math.abs(by) / now.step)) : 0) * now.step, behavior: 'smooth' });
      window.setTimeout(() => { drag.current = null; }); // after the click that follows a drag
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', drop);
    window.addEventListener('pointercancel', drop);
  }
  /** A tap on the card peeking in at a side brings it to the middle. */
  function tapped(e: MouseEvent<HTMLDivElement>) {
    const now = isDeck(row.current) ? pose() : null;
    if (!now) return;
    if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); return; }
    const box = now.deck.getBoundingClientRect(), from = e.clientX - (box.left + box.width / 2);
    if (e.detail > 0 && Math.abs(from) > now.cards[now.near]!.offsetWidth / 2) { e.preventDefault(); slide(Math.sign(from)); }
  }

  /** One person's card. The copies only fill the sides of the phone's deck. */
  const person = (s: Stylist, copy = false) => {
    const on = s.id === current?.id;
    const rated = s.rating != null && s.rating_count > 0;
    const online = bookableOnline(s);
    const about = stylistAbout(s, locale);
    const salon = salons.find((x) => worksAt(s, x.id));
    return (
      <li key={s.id} data-who={s.id} className={on ? 'is-on' : undefined}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse' && window.innerWidth > 1023) resting.current = window.setTimeout(() => setPicked(s.id), HOVER_MS); }}
        onPointerLeave={() => window.clearTimeout(resting.current)}>
        <button type="button" className="vteam__face" aria-expanded={on} aria-controls={copy ? undefined : `who-${s.id}`} onClick={() => { window.clearTimeout(resting.current); hold(); if (!isDeck(row.current)) setPicked(s.id); }}>
          <span className="vteam__photo"><ImgSlot src={stylistAvatarSrc(s)} alt="" priority={!copy && s.id === shown[0]?.id} sizes="(max-width: 1023px) 94vw, 50vw" /></span>
          <span className="vteam__name"><span><b>{s.name}</b><small>{t(s.role, locale)}</small></span></span>
        </button>
        <div className="vteam__more" id={copy ? undefined : `who-${s.id}`} inert={!on}>
          <div>
            <div className="vteam__in">
              <h2>{s.name}</h2>
              <p>{t(s.role, locale)}</p>
              {about && <p className="vteam__about">{about}</p>}
              <div className="vteam__tools" aria-hidden="true">{stylistTools(s).map((id) => <ToolArt key={id} id={id} />)}</div>
              <dl>
                {s.tags.length > 0 && <div><dt>{t('Best at', locale)}</dt><dd>{s.tags.map((tag) => t(tag, locale)).join(', ')}</dd></div>}
                <div><dt>{t('Works at', locale)}</dt><dd>{t(PLACE_LABEL[s.location ?? 'pasyala'] ?? 'Pasyala', locale)}</dd></div>
                {rated && <div><dt>{t('Rated', locale)}</dt><dd>{Number(s.rating).toFixed(1)} ★ ({s.rating_count})</dd></div>}
              </dl>
              {online
                ? <BookLink className="home-btn home-btn--primary" stylist={s} icon={<Icon name="calendar" size={17} />} pausedText="Book on WhatsApp">{t('Book with {name}', locale).replace('{name}', s.name)}</BookLink>
                : salon && <>
                  <p className="vteam__walk"><Icon name="people" size={17} />{t('Walk in at Kaleliya, no booking needed', locale)}</p>
                  <a className="home-btn home-btn--primary" href={salon.directions} target="_blank" rel="noopener noreferrer"><Icon name="pin" size={17} />{t('Directions', locale)}</a>
                </>}
            </div>
          </div>
        </div>
      </li>
    );
  };

  const copies = (people: Stylist[]) => people.length > 1 && <ul className="vteam__copy" aria-hidden="true" inert>{people.map((s) => person(s, true))}</ul>;

  return (
    <div className="vteam">
      <div className="vteam__head">
        {title}
        <div className="vteam__places" role="group" aria-label={t('Choose a salon', locale)}>
          {PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => { hold(); setPlace(p.id); setPicked(null); }}>{t(p.label, locale)}</button>)}
        </div>
      </div>
      <div ref={row} className="vteam__deck" onScroll={swiped} onClickCapture={tapped} onPointerDown={grab} onDragStart={(e) => e.preventDefault()}
        onTouchStart={() => { touching.current = true; hold(); }} onTouchEnd={() => { touching.current = false; }} onTouchCancel={() => { touching.current = false; }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setBusy(true); }} onPointerLeave={() => { hold(); setBusy(false); }}
        onFocus={(e) => { if (e.target.matches(':focus-visible')) setBusy(true); }} onBlur={() => { hold(); setBusy(false); }}>
        {copies(shown)}
        {inRows(shown).map((people) => <ul key={people[0]!.id}>{people.map((s) => person(s))}</ul>)}
        {copies(shown)}
      </div>
      {shown.length === 0 && <p className="vteam__none">{t('Our team here will be on the site soon. Walk in any day and a free stylist will look after you.', locale)}</p>}
      <p className="vteam__help">
        <span>{t('Not sure who to choose?', locale)} {t('Tell us the look and we will match you.', locale)}</span>
        {salons.filter((x) => place === 'all' || x.id === place).map((x) => <a key={x.id} href={`tel:${x.phone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{t(x.name, locale)} {x.phone}</a>)}
      </p>
    </div>
  );
}
