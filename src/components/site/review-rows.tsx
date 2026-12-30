'use client';
import { useEffect, useRef } from 'react';
import { ReviewCard } from '@/components/home/guest-reviews';
import type { GuestReview } from '@/lib/queries';

const SPEED = 34; // px a second
const REST = 1800; // ms before a row moves on after a swipe
const NEWEST = 40;

/** One endless row. It drifts by itself, waits while it is pointed at or read,
    and can be swiped or dragged either way. */
function Row({ items, back }: { items: GuestReview[]; back: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = Array.from({ length: Math.ceil(7 / items.length) }, () => items).flat();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pos = 0, last = 0, frame = 0, until = 0, held = false, seen = true, from: number | null = null;
    // stay near the middle, so there is always something to swipe to on both sides
    const wrap = (x: number) => {
      const half = el.scrollWidth / 2, start = Math.max(0, (half - el.clientWidth) / 2);
      return start + ((((x - start) % half) + half) % half);
    };
    const step = (now: number) => {
      const dt = Math.min(now - last, 60);
      last = now;
      if (seen && !held && now > until) {
        pos = wrap(pos + (back ? -1 : 1) * SPEED * dt / 1000);
        el.scrollLeft = pos;
      } else pos = el.scrollLeft;
      frame = requestAnimationFrame(step);
    };
    el.scrollLeft = pos = wrap(0);
    if (!still) frame = requestAnimationFrame((now) => { last = now; step(now); });

    const io = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; });
    io.observe(el);
    const rest = () => { until = performance.now() + REST; };
    const off = new AbortController(), on = { signal: off.signal, passive: true };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') held = true; }, on);
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && from === null) held = false; }, on);
    el.addEventListener('touchstart', () => { held = true; }, on);
    for (const end of ['touchend', 'touchcancel'] as const) el.addEventListener(end, () => { held = false; rest(); }, on);
    el.addEventListener('wheel', rest, on);
    el.addEventListener('focus', () => { held = true; }, on);
    el.addEventListener('blur', () => { held = false; }, on);
    // a mouse drags the row
    el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) { from = e.clientX + (el.scrollLeft = wrap(el.scrollLeft)); el.setPointerCapture(e.pointerId); } }, on);
    el.addEventListener('pointermove', (e) => { if (from !== null) el.scrollLeft = from - e.clientX; }, on);
    for (const end of ['pointerup', 'pointercancel'] as const) el.addEventListener(end, (e) => { if (from === null) return; from = null; held = el.matches(':hover'); if (e.type === 'pointerup') rest(); }, on);
    return () => { cancelAnimationFrame(frame); io.disconnect(); off.abort(); };
  }, [back]);

  return <div className="vsay__row" ref={ref} tabIndex={0}>{[...set, ...set].map((r, i) => <ReviewCard key={i} r={r} hidden={i >= items.length} />)}</div>;
}

/** The newest reviews drifting past, always two rows in opposite directions. */
export function ReviewRows({ items }: { items: GuestReview[] }) {
  const list = items.slice(0, NEWEST);
  // too few to share out: both rows carry them all, the second starting halfway
  // round so the same review is not above itself
  const half = Math.ceil(list.length / 2);
  const rows = list.length < 6
    ? [list, [...list.slice(half), ...list.slice(0, half)]]
    : [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)];
  return <div className="vsay__rows">{rows.map((row, i) => <Row key={i} items={row} back={i === 1} />)}</div>;
}
