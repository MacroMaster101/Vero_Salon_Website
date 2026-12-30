import { useEffect, useRef, type RefObject } from 'react';

const PHONE = '(max-width: 599px)'; // same width as in booking-phone.css

/** How far each card is from the middle of the row, in cards, going round: the last one stands left of the first. */
function offsets(row: HTMLElement) {
  const cards = [...row.children] as HTMLElement[], n = cards.length, middle = row.scrollLeft + row.clientWidth / 2;
  return cards.map((card) => {
    const real = (card.offsetLeft + card.offsetWidth / 2 - middle) / card.offsetWidth;
    return { card, real, seen: n > 2 ? real - n * Math.round(real / n) : real };
  });
}

/**
 * On phones: a ring of cards where the one in the middle is the chosen one. For the CSS each
 * card gets --at (its place in the row, so the chosen one has neighbours on both sides), --turn
 * (how many cards to move over when it comes round), --o (how far it is from the middle, -1 to
 * 1) and --d (the same without the sign). `onSettle` hears which card people slid to the
 * middle; a row that moves by itself (a tap, coming back) never picks anything.
 */
export function useCentreSlider(ref: RefObject<HTMLElement | null>, chosen: number, count: number, onSettle: (index: number) => void) {
  const now = useRef({ chosen, onSettle });
  useEffect(() => { now.current = { chosen, onSettle }; });

  useEffect(() => {
    const row = ref.current, card = row?.children[chosen] as HTMLElement | undefined;
    if (!row?.scrollTo || !card) return;
    const middle = () => card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
    let timer = 0;
    if (window.matchMedia?.(PHONE).matches) {
      // deal the cards again around the chosen one, without anything seeming to move
      const before = offsets(row)[chosen]!.seen, n = count;
      ([...row.children] as HTMLElement[]).forEach((c, i) => c.style.setProperty('--at', String((i - chosen + n + Math.floor(n / 2)) % n)));
      row.style.scrollSnapType = 'none';
      row.scrollLeft = middle() - before * card.offsetWidth;
      timer = window.setTimeout(() => { row.style.scrollSnapType = ''; }, 500);
    }
    row.scrollTo({ left: middle(), behavior: 'smooth' });
    return () => { window.clearTimeout(timer); row.style.scrollSnapType = ''; };
  }, [ref, chosen, count]);

  useEffect(() => {
    const row = ref.current, phone = window.matchMedia?.(PHONE);
    if (!row || !phone) return;
    let held = false, theirs = false, timer = 0;
    const draw = () => offsets(row).forEach(({ card, real, seen }) => {
      const near = Math.max(-1, Math.min(1, seen));
      card.style.setProperty('--turn', String(Math.round(seen - real)));
      card.style.setProperty('--o', near.toFixed(3));
      card.style.setProperty('--d', Math.abs(near).toFixed(3));
    });
    const settle = () => {
      if (held || !theirs || !phone.matches) return;
      theirs = false;
      const far = offsets(row).map((c) => Math.abs(c.seen)), index = far.indexOf(Math.min(...far));
      if (index !== now.current.chosen) now.current.onSettle(index);
    };
    const wait = () => { window.clearTimeout(timer); timer = window.setTimeout(settle, 140); };
    const scroll = () => { draw(); wait(); };
    const hold = () => { held = true; };
    const slide = () => { if (held) theirs = true; };
    const free = () => { if (held) { held = false; wait(); } };
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) theirs = true; };
    draw();
    const size = new ResizeObserver(draw);
    size.observe(row);
    row.addEventListener('scroll', scroll, { passive: true });
    row.addEventListener('wheel', wheel, { passive: true });
    row.addEventListener('scroll', slide, { passive: true });
    row.addEventListener('pointerdown', hold);
    row.addEventListener('touchstart', hold, { passive: true });
    for (const e of ['pointerup', 'touchend', 'touchcancel'] as const) window.addEventListener(e, free);
    return () => {
      window.clearTimeout(timer);
      size.disconnect();
      row.removeEventListener('scroll', scroll);
      row.removeEventListener('wheel', wheel);
      row.removeEventListener('scroll', slide);
      row.removeEventListener('pointerdown', hold);
      row.removeEventListener('touchstart', hold);
      for (const e of ['pointerup', 'touchend', 'touchcancel'] as const) window.removeEventListener(e, free);
    };
  }, [ref, count]);
}
