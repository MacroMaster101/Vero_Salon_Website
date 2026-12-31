'use client';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ImgSlot } from '@/components/site/img-slot';
import Link from 'next/link';
import { useBookingEnabled } from '@/components/booking/booking-provider';
import { BookButton, BookLink } from '@/components/site/book-button';
import { Icon } from '@/components/ui/icon';
import type { Stylist, StylistLocation } from '@/lib/supabase/types';
import { worksAt } from '@/lib/stylist-location';
import { ratingLabel, stylistAbout, stylistAvatarSrc } from '@/lib/stylist-card';
import { t } from '@/lib/i18n/translations';

const STRAP = [26, 58, 40, 70, 48];     // strap lengths, so the badges hang at different heights
const AUTO_MS = 4200;                   // slides on by one badge (only when they don't all fit)
const HOLD_MS = 9000;                   // stays put this long after someone touches the row
const K = 0.018, DAMP = 0.03, MAX = 14; // swing spring (per frame), max tilt in degrees
const SALONS: { id: Exclude<StylistLocation, 'both'>; name: string }[] = [
  { id: 'pasyala', name: 'Pasyala' },
  { id: 'kaleliya', name: 'Kaleliya' },
];
/* Open salon scissors that finish each end of the rail (desktop): red
   handles like the straps, steel blades that give a small snip now and then.
   Drawn pointing left; the right end is mirrored in CSS. */
function RailScissors({ side }: { side: 'l' | 'r' }) {
  const id = `vbs-${side}`;
  return <span className={`vbadges__end vbadges__end--${side}`} aria-hidden="true">
    <svg viewBox="0 0 120 48" width="6.5rem" height="2.625rem">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f6f6" /><stop offset=".55" stopColor="#b9b9b9" /><stop offset="1" stopColor="#7d7d7d" />
        </linearGradient>
      </defs>
      <g className="vbadges__blade vbadges__blade--a">
        <path d="M84 20 Q72 21 62 24.5 L5 38 Q3 38.6 4.2 37 L60 22 Q70 18.5 84 17 Z" fill={`url(#${id})`} />
        <circle cx="96" cy="15" r="10.5" fill="none" stroke="var(--accent)" strokeWidth="5" />
      </g>
      <g className="vbadges__blade vbadges__blade--b">
        <path d="M84 28 Q72 27 62 23.5 L5 10 Q3 9.4 4.2 11 L60 26 Q70 29.5 84 31 Z" fill={`url(#${id})`} />
        <circle cx="96" cy="33" r="10.5" fill="none" stroke="var(--accent)" strokeWidth="5" />
      </g>
      <circle cx="62" cy="24" r="3.4" fill="#d9d9d9" stroke="#6f6f6f" strokeWidth="1" />
    </svg>
  </span>;
}

/* Home "Meet our stylists": each stylist is a staff badge hanging on a strap
   from a rail, with a switch between the two salons (Pasyala, Kaleliya).
   The badges swing like the real thing (a spring each): a small push when
   the mouse comes onto one, and a lag as the row slides.
   When they don't all fit (phones, or more than four on a computer) the row
   is an endless loop: the badges are drawn three times and the scroll is
   quietly moved back to the middle copy whenever it drifts into an outer
   one, so there are always badges on both sides. It slides on by itself,
   one badge at a time, and stays put for a while after someone swipes,
   drags (mouse) or flips a badge. Tap or click a badge to flip it: the back
   has specialties, rating and Book. Reduced motion: no swinging or sliding
   by itself.
   Someone who is the only one there gets a bigger badge with everything about
   them beside it, so there is nothing to flip. The salon switch shows only
   when both salons have someone. Styles: team-section.css. */
export function TeamBadges({ stylists, locale }: { stylists: Stylist[]; locale: string }) {
  const staffed = SALONS.filter(s => stylists.some(st => worksAt(st, s.id)));
  const [chosen, setSalon] = useState<string>('pasyala');
  const salon = staffed.some(s => s.id === chosen) ? chosen : staffed[0]?.id ?? chosen;
  const bookable = useBookingEnabled();
  const [flipped, setFlipped] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const list = stylists.filter(s => worksAt(s, salon));
  const n = list.length;
  const looping = n > 1 && (narrow || n > 4);
  const copies = looping ? 3 : 1;
  const items = Array.from({ length: copies }, (_, c) => list.map((s, i) => ({ s, i, c, key: `${c}-${s.id}` }))).flat();

  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const hangers = useRef<(HTMLDivElement | null)[]>([]);
  const phys = useRef<{ a: number; v: number }[]>([]);
  const frame = useRef(0);
  const lastX = useRef(0);
  const calm = useRef(false);        // reduced motion
  const held = useRef(false);        // someone touched the row lately
  const holdTimer = useRef(0);
  const hovering = useRef(false);    // mouse on the row: don't slide away from under it
  const inView = useRef(false);
  const flippedRef = useRef<string | null>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const settle = useRef(0);
  useEffect(() => { flippedRef.current = flipped; }, [flipped]);

  // one animation loop for every badge; it stops itself once all hang still
  const loop = useRef<() => void>(() => {});
  function step() {
    frame.current = 0;
    let moving = false;
    const el = track.current;
    if (el) {
      const dx = el.scrollLeft - lastX.current;
      lastX.current = el.scrollLeft;
      if (Math.abs(dx) > 0.3 && !calm.current) {
        const push = Math.max(-0.6, Math.min(0.6, dx * 0.03));   // the row slides, the badges lag behind
        for (const p of phys.current) p.v -= push;
        moving = true;
      }
    }
    phys.current.forEach((p, i) => {
      p.v += -K * p.a - DAMP * p.v;
      p.a = Math.max(-MAX, Math.min(MAX, p.a + p.v));
      if (Math.abs(p.a) > 0.02 || Math.abs(p.v) > 0.02) moving = true;
      else { p.a = 0; p.v = 0; }
      const h = hangers.current[i];
      if (h) h.style.transform = p.a ? `rotate(${p.a.toFixed(3)}deg)` : '';
    });
    if (moving) frame.current = requestAnimationFrame(() => loop.current());
  }
  useEffect(() => { loop.current = step; });
  const wake = () => { if (!frame.current) frame.current = requestAnimationFrame(() => loop.current()); };
  const kick = (i: number, dv: number) => {
    const p = phys.current[i];
    if (!p || calm.current) return;
    p.v += dv;
    wake();
  };

  // loop: the width of one copy, and where the middle copy starts
  const copyWidth = () => {
    const el = track.current;
    const a = el?.children[0] as HTMLElement | undefined, b = el?.children[n] as HTMLElement | undefined;
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  };
  const jump = (by: number) => {
    const el = track.current;
    if (!el || !by) return;
    el.classList.add('is-jumping');            // no snapping or smooth scroll for the jump itself
    el.scrollLeft += by;
    lastX.current = el.scrollLeft;             // so the jump doesn't swing the badges
    el.classList.remove('is-jumping');
  };
  // back into the middle copy once the row has come to rest in an outer one
  const recentre = () => {
    const el = track.current, w = copyWidth();
    if (!el || !looping || !w || drag.current) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    const start = (el.children[n] as HTMLElement).offsetLeft;
    if (mid < start) jump(w);
    else if (mid > start + w) jump(-w);
  };

  useEffect(() => {
    calm.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mq = window.matchMedia('(max-width: 899px)');
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    const el = root.current;
    const io = el ? new IntersectionObserver(([e]) => {
      inView.current = !!e?.isIntersecting;
      if (e?.isIntersecting) setSeen(true);
    }, { threshold: 0.3 }) : null;
    if (el) io?.observe(el);
    return () => { mq.removeEventListener('change', sync); io?.disconnect(); cancelAnimationFrame(frame.current); frame.current = 0; };
  }, []);

  // a fresh set of badges (other salon, loop on or off): start on the middle copy's first badge
  useLayoutEffect(() => {
    phys.current = Array.from({ length: n * copies }, () => ({ a: 0, v: 0 }));
    const el = track.current;
    if (!el) return;
    el.classList.add('is-jumping');
    if (looping) {
      const first = el.children[n] as HTMLElement | undefined;
      el.scrollLeft = first ? first.offsetLeft - (narrow ? (el.clientWidth - first.offsetWidth) / 2 : 8) : 0;
    } else el.scrollLeft = 0;
    lastX.current = el.scrollLeft;
    el.classList.remove('is-jumping');
  }, [salon, n, copies, looping, narrow]);

  // drop in (first view, and when the salon changes) with a little swing each
  useEffect(() => {
    if (!seen || calm.current) return;
    const timers: number[] = [];
    for (let i = 0; i < n * copies; i++) {
      const j = i % Math.max(n, 1);
      timers.push(window.setTimeout(() => kick(i, (j % 2 ? -1 : 1) * (0.9 + (j % 3) * 0.2)), 260 + j * 110));
    }
    return () => timers.forEach(clearTimeout);
    // kick only touches refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [salon, n, copies, seen]);

  // slide on by one badge when they don't all fit
  useEffect(() => {
    const id = window.setInterval(() => {
      const el = track.current;
      if (!el || calm.current || !inView.current || hovering.current || flippedRef.current) return;
      if (held.current) return;
      if (el.scrollWidth <= el.clientWidth + 4) return;
      const a = el.children[0] as HTMLElement | undefined, b = el.children[1] as HTMLElement | undefined;
      el.scrollBy({ left: a && b ? b.offsetLeft - a.offsetLeft : el.clientWidth * 0.8, behavior: 'smooth' });
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, []);

  function onScroll() {
    wake();
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(recentre, 160);
  }

  function hold() {
    held.current = true;
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => { held.current = false; }, HOLD_MS);
  }

  function flip(key: string, i: number, e: React.MouseEvent<HTMLElement>) {
    if (drag.current?.moved) return;            // that was a drag, not a click
    const el = track.current;
    const badge = e.currentTarget.closest('.vbadge') as HTMLElement | null;
    hold();
    // a badge partly out of view slides into view first
    if (el && badge && el.scrollWidth > el.clientWidth + 4) {
      const r = badge.getBoundingClientRect(), box = el.getBoundingClientRect();
      if (r.left < box.left - 2 || r.right > box.right + 2) {
        el.scrollTo({ left: badge.offsetLeft - (el.clientWidth - badge.offsetWidth) / 2, behavior: 'smooth' });
        return;
      }
    }
    setFlipped(key);
    kick(i, 0.9);
  }
  function unflip(i: number) {
    hold();
    setFlipped(null);
    kick(i, -0.8);
  }

  // mouse: drag the row sideways (touch scrolls natively)
  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    hold();
    const el = track.current;
    if (e.pointerType !== 'mouse' || !el || el.scrollWidth <= el.clientWidth + 4) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, moved: false };
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current, el = track.current;
    if (!d || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.classList.add('is-dragging');
      try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  }
  function onUp() {
    const el = track.current;
    el?.classList.remove('is-dragging');      // snapping comes back and settles on a badge
    hold();
    window.setTimeout(() => { drag.current = null; onScroll(); }, 0);
  }

  /** Beside the badge of someone who is there alone. */
  function details(s: Stylist) {
    const alone = stylists.length === 1; // the section has no heading of its own then
    const about = stylistAbout(s, locale);
    const rating = ratingLabel(s.rating, s.rating_count);
    const Title = alone ? 'h2' : 'h3';
    return <div className="vbadges__who">
      <Title className="home-h">{alone ? t('Meet {name}', locale).replace('{name}', s.name) : s.name}</Title>
      {about && <p className="vbadges__about">{about}</p>}
      {rating.reviews && <p className="vbadge__rating"><Icon name="star" size={14} />{rating.stars.replace('★ ', '')} <span>{rating.reviews}</span></p>}
      {s.tags.length > 0 && <dl><dt>{t('Best at', locale)}</dt><dd>{s.tags.map(tag => t(tag, locale)).join(', ')}</dd></dl>}
      {salon === 'kaleliya' && <p className="vbadges__walk"><Icon name="people" size={17} />{t('Walk in at Kaleliya, no booking needed', locale)}</p>}
      <div className="vbadges__go">
        {salon !== 'kaleliya' && bookable && <BookLink className="home-btn home-btn--primary" stylist={s} icon={<Icon name="calendar" size={17} />} pausedText="Book on WhatsApp">{t('Book with {name}', locale).replace('{name}', s.name)}</BookLink>}
        {alone && <Link className="home-btn home-btn--ghost" href="/stylists">{t('See the team', locale)}</Link>}
      </div>
    </div>;
  }
  const solo = n === 1;

  return <div className={`vbadges${seen ? ' is-in' : ''}${solo ? ' vbadges--solo' : ''}${staffed.length > 1 ? '' : ' vbadges--bare'}`} ref={root}>
    <RailScissors side="l" />
    <RailScissors side="r" />
    {staffed.length > 1 && <div className="vbadges__switch" role="group" aria-label={t('Choose a salon', locale)}>
      {SALONS.map(s => {
        const count = stylists.filter(st => worksAt(st, s.id)).length;
        return <button
          type="button"
          key={s.id}
          className={`vbadges__tab${salon === s.id ? ' is-on' : ''}`}
          aria-pressed={salon === s.id}
          onClick={() => { setSalon(s.id); setFlipped(null); hold(); }}
        >
          <Icon name="pin" size={14} />{t(s.name, locale)}<span>{count}</span>
        </button>;
      })}
    </div>}

    {n > 0 && <div
          className={`vbadges__track${looping ? ' is-loop' : ''}`}
          ref={track}
          key={`${salon}-${copies}`}
          onScroll={onScroll}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerEnter={e => { if (e.pointerType === 'mouse') hovering.current = true; }}
          onPointerLeave={e => { if (e.pointerType === 'mouse') hovering.current = false; }}
          onWheel={hold}
        >
          {items.map(({ s, i, c, key }, k) => {
            const on = flipped === key;
            const clone = looping && c !== 1;      // the outer copies are only there for the loop
            const role = t(s.role, locale);
            const about = stylistAbout(s, locale);
            const rating = ratingLabel(s.rating, s.rating_count);
            return <div className="vbadge" key={key} aria-hidden={clone || undefined} style={{ ['--strap' as string]: `${STRAP[i % STRAP.length]}px`, ['--i' as string]: i } as CSSProperties}>
              <div
                className="vbadge__hang"
                ref={el => { hangers.current[k] = el; }}
                onPointerEnter={e => { if (e.pointerType === 'mouse' && !drag.current) kick(k, Math.max(-0.32, Math.min(0.32, (e.movementX || 1) * 0.04))); }}
              >
                <span className="vbadge__strap" aria-hidden="true" />
                <span className="vbadge__clip" aria-hidden="true" />
                {solo ? <div className="vbadge__card"><div className="vbadge__front">
                  <span className="vbadge__slot" aria-hidden="true" />
                  <span className="vbadge__photo"><ImgSlot src={stylistAvatarSrc(s)} alt={s.name} sizes="max(340px, 24vw)" /></span>
                  <span className="vbadge__role">{role}</span>
                  <b className="vbadge__name">{s.name}</b>
                </div></div> : <div className={`vbadge__card${on ? ' is-flipped' : ''}`}>
                  <button type="button" className="vbadge__front" inert={on} tabIndex={clone ? -1 : undefined} aria-label={`${s.name}, ${role}: ${t('Show details', locale)}`} onClick={e => flip(key, k, e)}>
                    <span className="vbadge__slot" aria-hidden="true" />
                    <span className="vbadge__photo"><ImgSlot src={stylistAvatarSrc(s)} alt="" sizes="(max-width: 899px) 64vw, max(240px, 12vw)" /></span>
                    <span className="vbadge__role">{role}</span>
                    <b className="vbadge__name">{s.name}</b>
                    <span className="vbadge__turn" aria-hidden="true"><Icon name="sync" size={14} /></span>
                  </button>
                  <div className="vbadge__back" inert={!on}>
                    <span className="vbadge__slot" aria-hidden="true" />
                    <button type="button" className="vbadge__close" aria-label={t('Close', locale)} onClick={() => unflip(k)}><Icon name="xmark" size={15} /></button>
                    <span className="vbadge__role">{role}</span>
                    <b className="vbadge__name">{s.name}</b>
                    {rating.reviews && <p className="vbadge__rating"><Icon name="star" size={14} />{rating.stars.replace('★ ', '')} <span>{rating.reviews}</span></p>}
                    {about && <p className="vbadge__about">{about}</p>}
                    {s.tags.length > 0 && <>
                      <span className="vbadge__label">{t('Specialties', locale)}</span>
                      <ul className="vbadge__tags">{s.tags.map(tag => <li key={tag}><Icon name="check" size={13} />{t(tag, locale)}</li>)}</ul>
                    </>}
                    {/* online booking is for Pasyala, so under the Kaleliya tab it's walk-ins */}
                    {salon === 'kaleliya'
                      ? <p className="vbadge__walk"><Icon name="people" size={15} />{t('Walk in at Kaleliya, no booking needed', locale)}</p>
                      : <BookButton className="vbadge__book" icon={<Icon name="calendar" size={15} />} iconSize={15}>{t('Book a visit', locale)}</BookButton>}
                  </div>
                </div>}
              </div>
            </div>;
          })}
          {solo && details(list[0]!)}
        </div>}
  </div>;
}
