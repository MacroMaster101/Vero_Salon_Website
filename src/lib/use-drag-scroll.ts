import { useEffect, type RefObject } from 'react';

/**
 * Lets a mouse drag a sideways list the way a finger does. A drag never counts as a click on what is under it.
 * It glides to the nearest of the list's children, or of the elements `stops` finds.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>, stops?: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let from: { x: number; left: number } | null = null, moved = false, back = 0;
    const down = (e: PointerEvent) => { moved = false; if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, left: el.scrollLeft }; };
    const move = (e: PointerEvent) => {
      if (!from || (!moved && Math.abs(e.clientX - from.x) < 6)) return;
      moved = true;
      el.style.scrollSnapType = 'none';
      el.scrollLeft = from.left - (e.clientX - from.x);
    };
    const up = () => {
      if (!from) return;
      from = null;
      if (!moved) return;
      // glide to the nearest card; switching the snapping back on at once would jump there
      const start = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0, cards = [...(stops ? el.querySelectorAll<HTMLElement>(stops) : el.children)] as HTMLElement[];
      const centred = getComputedStyle(cards[0]!).scrollSnapAlign.includes('center');
      const places = cards.map((c) => Math.min(el.scrollWidth - el.clientWidth, Math.max(0, c.offsetLeft - (centred ? (el.clientWidth - c.offsetWidth) / 2 : start))));
      const left = places.reduce((a, b) => (Math.abs(b - el.scrollLeft) < Math.abs(a - el.scrollLeft) ? b : a));
      el.scrollTo({ left, behavior: 'smooth' });
      window.clearTimeout(back);
      back = window.setTimeout(() => { el.style.scrollSnapType = ''; }, 500);
    };
    const click = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
    const still = (e: Event) => e.preventDefault(); // photos would be picked up instead
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('click', click, true);
    el.addEventListener('dragstart', still);
    return () => {
      window.clearTimeout(back);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('click', click, true);
      el.removeEventListener('dragstart', still);
    };
  }, [ref, stops]);
}
