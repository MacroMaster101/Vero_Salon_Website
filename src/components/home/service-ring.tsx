'use client';
/* Home "Services & pricing": the category cards sit on a turning ring.
   The front card is largest and straight, the side cards are smaller, a little
   lower and lean outwards. It rests on each card, then glides to the next.
   Drag or flick it sideways with mouse or finger (or swipe sideways on a
   touchpad); it settles on the nearest card. Tapping a side
   card turns it to the front; tapping the front card opens /services.
   Position comes from two numbers per card (--s = sin, --k = closeness to the
   front) so sizes stay in CSS (services-menu.css) and the server render already
   shows the resting ring. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ImgSlot } from '@/components/site/img-slot';

export type RingCard = { slug: string; image: string; focus: string; name: string; note: string | null; from: string };

const REST_MS = 3600;   // time on each card before turning
const GLIDE_MS = 900;   // one turn
const SNAP_MS = 520;    // settling after a drag
const DRAG_PX = 6;      // movement before a press counts as a drag
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function pose(base: number, i: number, n: number) {
  const a = base + (i * 2 * Math.PI) / n;
  const s = Math.sin(a), c = Math.cos(a);
  return { s, k: (1 + c) / 2 };
}
const styleFor = (base: number, i: number, n: number): CSSProperties => {
  const { s, k } = pose(base, i, n);
  return { ['--s' as string]: s.toFixed(4), ['--k' as string]: k.toFixed(4), zIndex: Math.round(k * 100) + 1 };
};
const frontOf = (base: number, n: number) => {
  let best = 0, bestK = -1;
  for (let i = 0; i < n; i++) { const { k } = pose(base, i, n); if (k > bestK) { bestK = k; best = i; } }
  return best;
};

export function ServiceRing({ cards, label }: { cards: RingCard[]; label: string }) {
  const n = cards.length;
  const step = (2 * Math.PI) / n;
  const stage = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLAnchorElement | null)[]>([]);
  const base = useRef(0);
  const anim = useRef<{ from: number; to: number; start: number; dur: number; fn: (t: number) => number } | null>(null);
  const drag = useRef<{ id: number; x: number; base: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null);
  const dragged = useRef(false);
  const restUntil = useRef(0);
  const paused = useRef(false);
  const visible = useRef(false);
  const reduced = useRef(false);
  const [front, setFront] = useState(0);

  const paint = useCallback(() => {
    items.current.forEach((el, i) => {
      if (!el) return;
      const { s, k } = pose(base.current, i, n);
      el.style.setProperty('--s', s.toFixed(4));
      el.style.setProperty('--k', k.toFixed(4));
      el.style.zIndex = String(Math.round(k * 100) + 1);
    });
    setFront(prev => { const f = frontOf(base.current, n); return f === prev ? prev : f; });
  }, [n]);

  const glideTo = useCallback((to: number, dur: number, fn = ease) => {
    anim.current = { from: base.current, to, start: performance.now(), dur: reduced.current ? 1 : dur, fn };
  }, []);

  // bring card i to the front by the shortest way round
  const bringToFront = useCallback((i: number) => {
    const target = -i * step;
    let delta = (target - base.current) % (2 * Math.PI);
    if (delta > Math.PI) delta -= 2 * Math.PI;
    if (delta < -Math.PI) delta += 2 * Math.PI;
    if (Math.abs(delta) < 1e-3) return;
    glideTo(base.current + delta, GLIDE_MS);
    restUntil.current = performance.now() + GLIDE_MS + REST_MS * 1.6;
  }, [glideTo, step]);

  useEffect(() => {
    if (n < 2) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduced.current = mq.matches;
    const onMq = () => { reduced.current = mq.matches; };
    mq.addEventListener('change', onMq);
    const io = new IntersectionObserver(entries => { visible.current = !!entries[0]?.isIntersecting; }, { threshold: .35 });
    if (stage.current) io.observe(stage.current);
    restUntil.current = performance.now() + REST_MS;
    let raf = 0;
    const tick = (now: number) => {
      const a = anim.current;
      if (a) {
        const t = Math.min(1, (now - a.start) / a.dur);
        base.current = a.from + (a.to - a.from) * a.fn(t);
        paint();
        if (t >= 1) { anim.current = null; restUntil.current = now + REST_MS; }
      } else if (!drag.current && !paused.current && !reduced.current && visible.current && !document.hidden && now >= restUntil.current) {
        // turn so the card on the left comes to the front (front travels left to right)
        glideTo(Math.round(base.current / step) * step + step, GLIDE_MS);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); mq.removeEventListener('change', onMq); };
  }, [n, paint, glideTo, step]);

  // dragging: the front card follows the finger, a flick carries on, then it settles
  const radius = () => (items.current[0]?.offsetWidth ?? 300) * 1.02;
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || n < 2) return;
    anim.current = null;
    drag.current = { id: e.pointerId, x: e.clientX, base: base.current, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
    dragged.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > DRAG_PX) {
      d.moved = true; dragged.current = true;
      stage.current?.setPointerCapture(e.pointerId);
      stage.current?.classList.add('is-dragging');
    }
    if (!d.moved) return;
    const now = performance.now(), dt = Math.max(1, now - d.lastT);
    d.v = .6 * d.v + .4 * ((e.clientX - d.lastX) / dt);
    d.lastX = e.clientX; d.lastT = now;
    base.current = d.base + dx / radius();
    paint();
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    stage.current?.classList.remove('is-dragging');
    if (!d.moved) return;
    const thrown = base.current + (Math.max(-2.5, Math.min(2.5, d.v)) * 180) / radius();
    glideTo(Math.round(thrown / step) * step, SNAP_MS, easeOut);
  };

  // sideways swipe on a laptop touchpad turns it one card at a time
  const wheelX = useRef(0);
  const wheelAt = useRef(0);
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || n < 2) return;
    const now = performance.now();
    if (now - wheelAt.current < 450) return;
    wheelX.current += e.deltaX;
    if (Math.abs(wheelX.current) < 40) return;
    const dir = wheelX.current > 0 ? 1 : -1;
    wheelX.current = 0; wheelAt.current = now;
    const target = (Math.round(base.current / step) - dir) * step;
    glideTo(target, GLIDE_MS);
  };

  if (!n) return null;
  return <div className="svr home-reveal">
    <div
      ref={stage}
      className="svr-stage"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onWheel={onWheel}
      // a photo pressed and moved would start the browser's own image drag
      // (the faded copy) and cancel ours, so that is switched off here
      onDragStart={e => e.preventDefault()}
      // keep turning under the mouse; hold still only while a keyboard user is on a card
      onFocus={e => { if ((e.target as Element).matches(':focus-visible')) paused.current = true; }}
      onBlur={() => { paused.current = false; }}
    >
      <span className="svr-floor" aria-hidden />
      {cards.map((card, i) =>
        <Link
          key={card.slug}
          ref={el => { items.current[i] = el; }}
          href="/services"
          className={`svm-card svr-card${i === front ? ' is-front' : ''}`}
          style={styleFor(0, i, n)}
          draggable={false}
          onFocus={e => { if (e.currentTarget.matches(':focus-visible')) bringToFront(i); }}
          onClick={e => {
            if (dragged.current) { e.preventDefault(); dragged.current = false; return; }
            if (i !== front) { e.preventDefault(); bringToFront(i); }
          }}
        >
          <span className="svm-card__photo" style={{ ['--focus' as string]: card.focus }}><ImgSlot src={card.image} alt="" sizes="(max-width: 767px) 70vw, max(420px, 22vw)" /></span>
          <span className="svm-card__body">
            <b className="svm-card__name">{card.name}</b>
            {card.note && <span className="svm-card__note">{card.note}</span>}
            <span className="svm-card__from">{card.from}</span>
          </span>
        </Link>)}
    </div>
  </div>;
}
