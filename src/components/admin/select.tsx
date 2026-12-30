'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { CardImg } from '@/components/admin/media-card';
import { Icon, type IconName } from '@/components/ui/icon';
import { useLocale, useT } from '@/lib/i18n/locale-context';
import { minutesToLabel } from '@/lib/format';

/** `minute`: a time of day, written in the reader's language in place of `label`. */
export interface SelectOption { value: string; label: string; icon?: IconName; img?: string; minute?: number }

function Face({ o }: { o: SelectOption }) {
  if (o.img) return <span className="asel__img"><CardImg src={o.img} /></span>;
  return o.icon ? <Icon name={o.icon} size={17} className="asel__ic" /> : null;
}

/**
 * The dashboard's dropdown: an icon or photo beside each name, in the site's
 * colours. Sends `name` with the form like a native select. The list opens in
 * the browser's top layer, so a popup never cuts it. Styles: .asel in admin-theme.css.
 */
export function Select({ name, label, options, defaultValue, cols = 1, className = '' }: {
  name: string; label: string; options: SelectOption[]; defaultValue?: string | number | null;
  /** 2 = options side by side, for long lists of short names */
  cols?: 1 | 2; className?: string;
}) {
  const tr = useT();
  const locale = useLocale();
  const say = (o: SelectOption) => (o.minute === undefined ? tr(o.label) : minutesToLabel(o.minute, locale));
  const id = useId();
  const [value, setValue] = useState(String(defaultValue ?? options[0]?.value ?? ''));
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const button = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', when: 0 });
  const chosen = options.find((o) => o.value === value) ?? options[0];

  const show = () => { setAt(Math.max(0, options.findIndex((o) => o.value === chosen?.value))); setOpen(true); };
  const pick = (o?: SelectOption) => { if (o) setValue(o.value); setOpen(false); };

  // place the list under the button, or above it when there is more room there
  useLayoutEffect(() => {
    const ul = list.current, b = button.current;
    if (!open || !ul || !b) return;
    ul.showPopover?.();
    const r = b.getBoundingClientRect(), gap = 6, edge = 10;
    const below = window.innerHeight - r.bottom - gap - edge, above = r.top - gap - edge;
    const up = below < Math.min(ul.scrollHeight, 240) && above > below;
    const width = Math.min(Math.max(r.width, cols === 2 ? 300 : 0), window.innerWidth - edge * 2);
    Object.assign(ul.style, {
      width: `${width}px`, maxHeight: `${Math.min(320, up ? above : below)}px`,
      left: `${Math.max(edge, Math.min(r.left, window.innerWidth - edge - width))}px`,
      top: up ? 'auto' : `${r.bottom + gap}px`, bottom: up ? `${window.innerHeight - r.top + gap}px` : 'auto',
    });
  }, [open, cols]);
  useLayoutEffect(() => { if (open) list.current?.children[at]?.scrollIntoView?.({ block: 'nearest' }); }, [open, at]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      const t = e.target as Node;
      if (!list.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    const shut = () => setOpen(false);
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('scroll', away, true);
    window.addEventListener('resize', shut);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', shut);
    };
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    const step: Record<string, number> = { ArrowDown: cols, ArrowUp: -cols, ...(cols === 2 && open ? { ArrowRight: 1, ArrowLeft: -1 } : {}) };
    const last = options.length - 1;
    if (e.key in step) {
      e.preventDefault();
      if (open) setAt((i) => Math.max(0, Math.min(last, i + step[e.key]!))); else show();
    } else if (open && (e.key === 'Home' || e.key === 'End')) { e.preventDefault(); setAt(e.key === 'Home' ? 0 : last); }
    else if (open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(options[at]); }
    else if (open && e.key === 'Escape') { e.preventDefault(); setOpen(false); } // the popup around it stays
    else if (open && e.key === 'Tab') setOpen(false);
    else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now(), k = typed.current;
      k.text = (now - k.when > 700 ? '' : k.text) + e.key.toLowerCase();
      k.when = now;
      const i = options.findIndex((o) => say(o).toLowerCase().startsWith(k.text));
      if (i < 0) return;
      if (open) setAt(i); else setValue(options[i]!.value);
    }
  }

  return (
    <div className={`asel ${className}`}>
      <input type="hidden" name={name} value={chosen?.value ?? ''} />
      <button ref={button} type="button" className="ainput asel__btn" role="combobox" aria-haspopup="listbox"
        aria-expanded={open} aria-controls={id} aria-label={`${tr(label)}: ${chosen ? say(chosen) : ''}`}
        aria-activedescendant={open ? `${id}-${at}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown}>
        {chosen && <Face o={chosen} />}
        <span className="asel__txt">{chosen ? say(chosen) : ''}</span>
        <Icon name="chevron" size={16} className="asel__chev" />
      </button>
      {open && (
        <ul ref={list} id={id} role="listbox" aria-label={tr(label)} popover="manual" className={`asel__list${cols === 2 ? ' asel__list--2' : ''}`}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === chosen?.value} className={i === at ? 'is-at' : undefined}
              onPointerMove={() => setAt(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
              <Face o={o} /><span className="asel__txt">{say(o)}</span>
              {o.value === chosen?.value && <Icon name="check" size={15} className="asel__tick" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
