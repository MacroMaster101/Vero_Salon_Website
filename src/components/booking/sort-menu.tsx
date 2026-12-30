'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';

/** Orders inside each category; the first is the salon's own. */
export const SORTS = [
  { id: 'salon', label: 'Recommended' },
  { id: 'cheap', label: 'Price: low to high' },
  { id: 'dear', label: 'Price: high to low' },
  { id: 'quick', label: 'Quickest first' },
  { id: 'name', label: 'Name: A to Z' },
] as const;
export type Sort = (typeof SORTS)[number]['id'];

/** The site's own menu: a browser's select list cannot be styled to match. */
export function SortMenu({ value, onChange, locale }: { value: Sort; onChange: (sort: Sort) => void; locale: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = SORTS.find((s) => s.id === value)!;

  useEffect(() => {
    if (!open) return;
    box.current?.querySelector('[role="menu"]')?.scrollIntoView?.({ block: 'nearest' }); // short phones: the whole step scrolls
    box.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  function close() { setOpen(false); button.current?.focus({ preventScroll: true }); }

  function onKeyDown(e: KeyboardEvent) {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') { setOpen(false); return; }
    const items = [...box.current!.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: (at + 1) % items.length, ArrowUp: (at - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); items[to]?.focus({ preventScroll: true }); }
  }

  return (
    <div className="vbk__sort" ref={box} onKeyDown={onKeyDown}>
      <button ref={button} type="button" className={`vbk__sort-button${value === 'salon' ? '' : ' is-on'}`} aria-haspopup="menu" aria-expanded={open} aria-label={`${t('Sort services', locale)}: ${t(current.label, locale)}`} title={t('Sort services', locale)} onClick={() => setOpen(!open)}>
        <Icon name="sort" size={17} />
        <span>{t(value === 'salon' ? 'Sort' : current.label, locale)}</span>
      </button>
      {open && (
        <div className="vbk__sort-menu" role="menu" aria-label={t('Sort services', locale)}>
          {SORTS.map((s) => (
            <button key={s.id} type="button" role="menuitemradio" aria-checked={s.id === value} tabIndex={-1} onClick={() => { onChange(s.id); close(); }}>
              {t(s.label, locale)}
              {s.id === value && <Icon name="check" size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
