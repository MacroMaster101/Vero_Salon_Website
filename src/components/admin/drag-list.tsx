'use client';
import { useEffect, useLayoutEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Toast } from '@/components/admin/form-kit';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';

/** The grip on a card in a DragList. The arrow keys move the card too. */
export function DragHandle({ name }: { name: string }) {
  const tr = useT();
  return (
    <button type="button" className="drag-handle" aria-label={`${tr('Move')} ${name}`} title={tr('Drag to change the order')}>
      <Icon name="grip" size={17} />
    </button>
  );
}

/** What a mouse can press on a card without picking the card up. */
const PRESSABLE = 'input, a, form, .btn, .afm-soft, .afm-icon';
const EASE = 'cubic-bezier(.22,1,.36,1)';

/**
 * A list whose cards are put in order by moving them: with the mouse from
 * anywhere on the card, by touch from its grip, or with the arrow keys on the
 * grip. `children` draws one card as an <li>. Styles: .drag in admin-theme.css.
 * With `onMoveOut` a card can also be let go over another box with a `data-drop`
 * name: this list stays as it was, and the page moves the card there.
 */
export function DragList<T>({ items, idOf, save, onMoveOut, className, children }: {
  items: T[]; idOf: (item: T) => string;
  save: (ids: string[]) => Promise<{ ok: true } | { error: string }>;
  onMoveOut?: (id: string, box: string) => void;
  className: string; children: (item: T, index: number) => ReactNode;
}) {
  const tr = useT();
  const ul = useRef<HTMLUListElement>(null);
  const [order, setOrder] = useState<string[] | null>(null); // while it differs from `items`
  const [saving, startSaving] = useTransition();
  const [note, setNote] = useState<{ n: number; text: string; bad: boolean } | null>(null);

  // the saved order arrived (or the list changed): follow it again
  const key = items.map(idOf).join('\n');
  const [seen, setSeen] = useState(key);
  if (key !== seen && !saving) { setSeen(key); setOrder(null); }

  const place = (item: T) => { const i = order ? order.indexOf(idOf(item)) : -1; return i < 0 ? Infinity : i; };
  const shown = order ? [...items].sort((a, b) => { const x = place(a), y = place(b); return x === y ? 0 : x - y; }) : items;
  const ids = shown.map(idOf);

  // Read by the pointer listeners, which live longer than one render.
  const live = useRef({ ids });
  const slots = useRef(new Map<Element, { x: number; y: number }>());
  const held = useRef<HTMLElement | null>(null);
  const focus = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  // Cards that changed place slide there.
  useLayoutEffect(() => {
    live.current.ids = ids;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    for (const li of Array.from(ul.current?.children ?? []) as HTMLElement[]) {
      const was = slots.current.get(li), x = li.offsetLeft, y = li.offsetTop;
      if (was && !calm && li !== held.current && (was.x !== x || was.y !== y))
        li.animate?.([{ transform: `translate(${was.x - x}px, ${was.y - y}px)` }, { transform: 'none' }], { duration: 260, easing: EASE });
    }
    slots.current.clear();
    if (focus.current) { focus.current = false; held.current?.querySelector<HTMLElement>('.drag-handle')?.focus(); held.current = null; }
  });

  function move(from: number, to: number) {
    for (const li of Array.from(ul.current!.children) as HTMLElement[]) slots.current.set(li, { x: li.offsetLeft, y: li.offsetTop });
    const next = [...live.current.ids];
    next.splice(to, 0, ...next.splice(from, 1));
    live.current.ids = next;
    flushSync(() => setOrder(next)); // the next step measures the cards in their new places
  }
  function store() {
    const next = live.current.ids;
    startSaving(async () => {
      const res = await save(next);
      const bad = 'error' in res;
      startSaving(() => {
        if (bad) setOrder(null);
        setNote((n) => ({ n: (n?.n ?? 0) + 1, text: bad ? res.error : tr('Order saved.'), bad }));
      });
    });
  }

  function onPointerDown(e: React.PointerEvent) {
    const list = ul.current!, target = e.target as HTMLElement;
    if (e.button !== 0 || stop.current || (items.length < 2 && !onMoveOut) || !list.contains(target)) return;
    const grip = target.closest('.drag-handle');
    if (!grip && (e.pointerType !== 'mouse' || target.closest(PRESSABLE))) return;
    const li = Array.from(list.children).find((c) => c.contains(target)) as HTMLElement | undefined;
    if (!li) return;
    const box = li.getBoundingClientRect(), begin = { x: e.clientX, y: e.clientY }, before = [...live.current.ids];
    const moved = before[Array.from(list.children).indexOf(li)];
    let at = { ...begin }, moving = false, frame = 0;
    let over: HTMLElement | undefined; // another box the card is held above
    const aim = (box?: HTMLElement) => { if (box !== over) { over?.classList.remove('is-aimed'); box?.classList.add('is-aimed'); over = box; } };

    const tick = () => {
      // near the top or bottom of the screen the page scrolls along
      const near = 90, up = near - at.y, down = at.y - (window.innerHeight - near);
      if (up > 0 || down > 0) window.scrollBy({ top: up > 0 ? -up / 6 : down / 6, behavior: 'instant' });
      const o = list.getBoundingClientRect(), x = at.x - o.left, y = at.y - o.top;
      const cards = Array.from(list.children) as HTMLElement[];
      const from = cards.indexOf(li);
      const to = cards.findIndex((c) => x >= c.offsetLeft && x < c.offsetLeft + c.offsetWidth && y >= c.offsetTop && y < c.offsetTop + c.offsetHeight);
      if (to >= 0 && to !== from && live.current.ids.length === cards.length) move(from, to);
      li.style.transform = `translate(${x - (begin.x - box.left) - li.offsetLeft}px, ${y - (begin.y - box.top) - li.offsetTop}px)`;
      if (onMoveOut) aim([...document.querySelectorAll<HTMLElement>('[data-drop]')].find((z) => {
        const r = z.getBoundingClientRect();
        return !z.contains(list) && at.x >= r.left && at.x < r.right && at.y >= r.top && at.y < r.bottom;
      }));
      frame = requestAnimationFrame(tick);
    };
    const onMove = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      at = { x: m.clientX, y: m.clientY };
      if (moving || Math.hypot(at.x - begin.x, at.y - begin.y) < 6) return;
      moving = true;
      held.current = li;
      try { list.setPointerCapture(e.pointerId); } catch { /* the finger is already up */ }
      li.classList.add('is-held');
      list.classList.add('is-dragging');
      tick();
    };
    const end = (keep: boolean) => {
      cancelAnimationFrame(frame);
      stop.current = null;
      off.abort();
      if (!moving) return;
      const from = li.style.transform;
      li.style.transform = '';
      li.classList.remove('is-held');
      list.classList.remove('is-dragging');
      held.current = null;
      const box = keep ? over?.dataset.drop : undefined;
      aim();
      if (keep && !box) li.animate?.([{ transform: from }, { transform: 'none' }], { duration: 220, easing: EASE });
      // letting go is not a click on what is under the mouse
      const swallow = (c: Event) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener('click', swallow, true), 0);
      if (!keep || box) { live.current.ids = before; setOrder(before); if (box && moved) onMoveOut!(moved, box); }
      else if (before.join('\n') !== live.current.ids.join('\n')) store();
    };
    const off = new AbortController(), on = { signal: off.signal };
    window.addEventListener('pointermove', onMove, on);
    window.addEventListener('pointerup', (u) => { if (u.pointerId === e.pointerId) end(true); }, on);
    window.addEventListener('pointercancel', () => end(false), on);
    window.addEventListener('keydown', (k) => { if (k.key === 'Escape') end(false); }, on);
    stop.current = () => end(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    const li = (e.target as HTMLElement).closest('.drag-handle') && Array.from(ul.current!.children).find((c) => c.contains(e.target as Node)) as HTMLElement | undefined;
    if (!step || !li || stop.current) return;
    e.preventDefault();
    const from = Array.from(ul.current!.children).indexOf(li), to = from + step;
    if (to < 0 || to >= shown.length) return;
    held.current = li;
    focus.current = true; // moving a card in the page can drop its focus
    move(from, to);
    store();
  }

  return (
    <>
      <ul ref={ul} className={`drag ${onMoveOut ? 'drag--out ' : ''}${className}`} onPointerDown={onPointerDown} onKeyDown={onKeyDown} onDragStart={(e) => e.preventDefault()}>
        {shown.map(children)}
      </ul>
      {note && <Toast key={note.n} message={note.text} bad={note.bad} />}
    </>
  );
}
