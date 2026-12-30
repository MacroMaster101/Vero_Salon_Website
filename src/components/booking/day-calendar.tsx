'use client';
import type { DateParts } from '@/lib/i18n/local-date';
import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/icon';
import { dayLabel, calendarWeeks } from '@/lib/booking-days';
import { holidayName } from '@/lib/i18n/holiday-name';
import { t } from '@/lib/i18n/translations';

const PHONE = '(max-width: 599px)'; // same width as in booking.css
const watchPhone = (tell: () => void) => {
  const query = window.matchMedia?.(PHONE);
  query?.addEventListener('change', tell);
  return () => query?.removeEventListener('change', tell);
};

/** a full-moon day or another holiday */
const closedIcon = (name: string) => (/poya/i.test(name) ? 'moon' : 'flag');

const PAGE = 5; // weeks shown at once

/**
 * Five weeks at a time, starting with this one, so no rows are lost on days gone
 * by. On phones it is folded to the week of the chosen day (booking.css hides the
 * others), which keeps the times in view; a button unfolds it.
 */
export function DayCalendar({ days, day, onDay, holidays, locale }: {
  /** every bookable day, YYYY-MM-DD, in order */
  days: string[];
  day: string | null;
  onDay: (day: string) => void;
  /** closed days with their names */
  holidays: Record<string, string>;
  locale: string;
}) {
  const [at, setAt] = useState(day ?? days[0]!); // a day in the week in view
  const [shown, setShown] = useState(day);
  if (day !== shown) { setShown(day); if (day) setAt(day); } // follow the chosen day (it can be picked for them)
  const [open, setOpen] = useState(false);
  const [back, setBack] = useState(false); // which way the days slide in
  const grid = useRef<HTMLDivElement>(null);
  const phone = useSyncExternalStore(watchPhone, () => window.matchMedia?.(PHONE).matches ?? false, () => false);

  const first = days[0]!, last = days.at(-1)!, all = calendarWeeks(days);
  const row = all.findIndex((w) => w.includes(at)), page = Math.floor(row / PAGE);
  const weeks = all.slice(page * PAGE, (page + 1) * PAGE), week = all[row]!;
  const folded = phone && !open;
  // the arrows go by page, or by week while folded; undefined = nothing there to book
  const to = (week?: string[]) => week?.find((d) => d >= first && d <= last);
  const earlier = to(all[folded ? row - 1 : (page - 1) * PAGE]), later = to(all[folded ? row + 1 : (page + 1) * PAGE]);
  // the title: the month in view, or both when it runs into the next one
  const seen = (folded ? week : weeks.flat()).filter((d) => d >= first && d <= last);
  const [from, until] = [seen[0]!, seen.at(-1)!];
  const title = from.slice(0, 7) === until.slice(0, 7) ? dayLabel(from, locale, { month: 'long', year: 'numeric' })
    : `${dayLabel(from, locale, { month: folded ? 'short' : 'long' })} – ${dayLabel(until, locale, { month: folded ? 'short' : 'long' })}`;
  const closed = seen.filter((d) => holidays[d]), allClosed = days.filter((d) => holidays[d]), listId = useId();
  const closedRow = (d: string, o: DateParts) => <li key={d} title={holidayName(holidays[d]!, locale)}><Icon name={closedIcon(holidays[d]!)} size={14} /><span>{dayLabel(d, locale, o)}</span> {holidayName(holidays[d]!, locale)}</li>;

  function onKeyDown(e: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const cells = [...grid.current!.querySelectorAll<HTMLElement>('[data-day]')];
    const from = cells.indexOf(document.activeElement as HTMLElement);
    if (!step || from < 0) return;
    e.preventDefault();
    let to = from + step;
    while (cells[to] instanceof HTMLButtonElement && (cells[to] as HTMLButtonElement).disabled) to += step; // over closed days
    cells[to]?.focus();
  }

  return (
    <section className={`vbk__cal${open ? ' is-open' : ''}`} aria-labelledby="vbk-day">
      <div className="vbk__cal-head">
        <span className="vbk__cal-icon" aria-hidden="true"><Icon name="calendar" size={20} /></span>
        <h4 id="vbk-day" aria-live="polite">{title}</h4>
        <button type="button" className="vbk__fold" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="calendar" size={16} />{t(open ? 'Show week' : 'More days', locale)}</button>
        <div className="vbk__turn">
          <button type="button" aria-label={t('Earlier days', locale)} disabled={!earlier} onClick={() => { setBack(true); if (earlier) setAt(earlier); }}><Icon name="chevron" size={16} style={{ rotate: '180deg' }} /></button>
          <button type="button" aria-label={t('Later days', locale)} disabled={!later} onClick={() => { setBack(false); if (later) setAt(later); }}><Icon name="chevron" size={16} /></button>
        </div>
      </div>
      <div className="vbk__week vbk__week--names" aria-hidden="true">{weeks[0]!.map((d) => <span key={d}>{dayLabel(d, locale, { weekday: 'short' })}</span>)}</div>
      <div key={page} ref={grid} className={`vbk__weeks${back ? ' is-back' : ''}`} onKeyDown={onKeyDown}>
        {weeks.map((w) => (
          <div key={w[0]} className={`vbk__week${w === week ? ' is-now' : ''}`}>
            {w.map((d) => {
              if (d < first || d > last) return <span key={d} data-day={d} aria-hidden="true">{Number(d.slice(8))}</span>;
              const name = holidays[d], opens = d.endsWith('-01'); // the first names its month
              const icon = name ? closedIcon(name) : d === day ? 'snip' : null;
              return (
                <button key={d} type="button" data-day={d} aria-pressed={d === day} aria-current={d === first ? 'date' : undefined} disabled={!!name}
                  title={name ? holidayName(name, locale) : undefined}
                  aria-label={`${dayLabel(d, locale, { weekday: 'long', day: 'numeric', month: 'long' })}${name ? `, ${t('Closed', locale)}` : ''}`}
                  onClick={() => { onDay(d); setAt(d); setOpen(false); }}>{Number(d.slice(8))}{opens ? <small aria-hidden="true">{dayLabel(d, locale, { month: 'short' })}</small> : icon && <Icon name={icon} size={12} />}</button>
              );
            })}
          </div>
        ))}
      </div>
      {closed.length > 0 && (
        <div className="vbk__shut">
          <b>{t('Closed', locale)}</b>
          <ul>{closed.map((d) => closedRow(d, { day: 'numeric', month: 'short' }))}</ul>
          {/* one line holds three (two on tablets); the rest are a tap away */}
          {closed.length > 2 && <button type="button" popoverTarget={listId} className={closed.length === 3 ? 'is-third' : undefined}>{t('See all', locale)}</button>}
          <div id={listId} popover="auto" className="vbk__shut-all" aria-label={t('Closed days', locale)} role="dialog">
            <h4>{t('Closed days', locale)}</h4>
            <ul>{allClosed.map((d) => closedRow(d, { weekday: 'short', day: 'numeric', month: 'short' }))}</ul>
          </div>
        </div>
      )}
    </section>
  );
}
