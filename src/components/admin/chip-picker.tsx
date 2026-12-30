'use client';
import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';

/**
 * Tap to pick from the usual answers, or add your own. Submits the picks as one
 * comma-separated value. `max` 1 means one answer: a new pick replaces the old one.
 * Styles: admin-people.css (.apick).
 */
export function ChipPicker({ name, label, options, value, onChange, max }: {
  name: string; label: string; options: string[]; value: string[]; onChange: (v: string[]) => void; max: number;
}) {
  const tr = useT();
  const [own, setOwn] = useState<string[]>(value); // stays in the list when tapped off again
  const [text, setText] = useState<string | null>(null); // null: not adding one
  const all = [...new Set([...options, ...own])];
  const full = max > 1 && value.length >= max;
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : max === 1 ? [v] : full ? value : [...value, v]);

  function add() {
    const typed = (text ?? '').replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
    setText(null);
    if (!typed || full) return;
    const v = all.find((x) => x.toLowerCase() === typed.toLowerCase()) ?? typed;
    if (!all.includes(v)) setOwn((now) => [...now, v]);
    if (!value.includes(v)) toggle(v);
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'Enter') { e.preventDefault(); add(); } // adds the word instead of saving the form
    if (e.key === 'Escape') { e.preventDefault(); setText(null); } // closes the box, not the pop-up
  }

  return (
    <div className="apick" role="group" aria-label={tr(label)}>
      <input type="hidden" name={name} value={value.join(', ')} />
      {all.map((v) => {
        const on = value.includes(v);
        return <button key={v} type="button" aria-pressed={on} disabled={full && !on} onClick={() => toggle(v)}>{on && <Icon name="check" size={14} />}{tr(v)}</button>;
      })}
      {text === null
        ? <button type="button" className="apick__add" disabled={full} onClick={() => setText('')}><Icon name="plus" size={14} />{tr('Add your own')}</button>
        : <input className="apick__own" autoFocus value={text} maxLength={30} aria-label={tr('Add your own')} placeholder={tr('Type it, then press Enter')} onChange={(e) => setText(e.target.value)} onKeyDown={key} onBlur={add} />}
    </div>
  );
}
