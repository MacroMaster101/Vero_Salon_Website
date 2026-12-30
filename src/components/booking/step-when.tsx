'use client';
import { Fragment, useEffect, useRef } from 'react';
import Image from 'next/image';
import type { Stylist } from '@/lib/supabase/types';
import { Icon } from '@/components/ui/icon';
import { stylistAvatarSrc, ratingLabel } from '@/lib/stylist-card';
import { dayLabel, partsWithOff, timeLabel } from '@/lib/booking-days';
import { durationLabel } from '@/lib/i18n/duration';
import { t } from '@/lib/i18n/translations';
import { useCentreSlider } from '@/lib/use-centre-slider';
import { useDragScroll } from '@/lib/use-drag-scroll';
import { OffRow, type OffTime } from './off-time';
import { DayCalendar } from './day-calendar';

/** Their photo at the size it is shown; uploads and drawn faces come as they are. */
function Face({ stylist }: { stylist: Stylist }) {
  const src = stylistAvatarSrc(stylist);
  return <Image src={src} alt="" width={320} height={320} quality={85} unoptimized={!src.startsWith('/')} />;
}

/** Step 2: who, which day and what time, all on one screen: a calendar with the chosen day's times beside it. */
export function StepWhen({ stylists, stylistId, onStylist, days, day, onDay, holidays, slots, taken = [], short = [], off, loading, failed = false, onRetry, minutes = 0, time, onTime, locale = 'en' }: {
  stylists: Stylist[];
  /** null = any stylist */
  stylistId: string | null;
  onStylist: (id: string | null) => void;
  /** every bookable day, YYYY-MM-DD */
  days: string[];
  day: string | null;
  onDay: (day: string) => void;
  /** closed days with their names */
  holidays: Record<string, string>;
  slots: string[];
  /** times someone else has booked, shown crossed out */
  taken?: string[];
  /** free, but this visit would run into the next booking; crossed out too */
  short?: string[];
  /** the salon's off time that day */
  off?: OffTime;
  loading: boolean;
  /** The times could not be fetched (no internet), as opposed to a full day. */
  failed?: boolean;
  onRetry?: () => void;
  /** how long the whole visit takes */
  minutes?: number;
  time: string | null;
  onTime: (time: string) => void;
  locale?: string;
}) {
  // coming back to this step: their time is in view, however far down the day it is
  const box = useRef<HTMLDivElement>(null);
  const people = useRef<HTMLDivElement>(null);
  useDragScroll(people);
  // the first card is "any stylist"
  useCentreSlider(people, stylists.findIndex((s) => s.id === stylistId) + 1, stylists.length + 1, (i) => onStylist(stylists[i - 1]?.id ?? null));
  useEffect(() => {
    const el = box.current, mine = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && mine) el.scrollTop += mine.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom + 60;
  }, [day, loading]);
  // on phones the week stays on top: a newly picked day shows its times from the first one
  const plan = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const [cal, times] = plan.current?.children ?? [], main = plan.current?.closest('.vbk__main');
    if (!cal || !times || !main || getComputedStyle(cal).position !== 'sticky') return;
    const under = cal.getBoundingClientRect().bottom - times.getBoundingClientRect().top;
    if (under > 0) main.scrollTop -= under;
  }, [day]);
  const next = day ? days.find((d) => d > day && !holidays[d]) : undefined;
  const { parts, offLast } = partsWithOff([...slots, ...taken, ...short].sort(), off);
  const long = (d: string) => dayLabel(d, locale, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <>
      <section className="vbk__block" aria-labelledby="vbk-who">
        <h4 id="vbk-who">{t('Stylist', locale)}</h4>
        <div className="vbk__people" ref={people}>
          <button type="button" aria-pressed={stylistId === null} onClick={() => onStylist(null)}>
            <span className="vbk__any" aria-hidden="true">
              <Icon name="people" size={20} />
              {/* on phones: the team, side by side */}
              {stylists.slice(0, 3).map((s) => <Face key={s.id} stylist={s} />)}
            </span>
            <span><b>{t('Any stylist', locale)}</b><small>{t('Soonest slots', locale)}</small></span>
          </button>
          {stylists.map((s) => {
            const rating = ratingLabel(s.rating, s.rating_count);
            return (
              <button key={s.id} type="button" aria-pressed={stylistId === s.id} onClick={() => onStylist(s.id)}>
                <Face stylist={s} />
                <span><b>{s.name}</b><small>{t(s.role, locale)}{rating.reviews && ` ${rating.stars}`}</small></span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="vbk__plan" ref={plan}>
        <DayCalendar days={days} day={day} onDay={onDay} holidays={holidays} locale={locale} />
        <section className="vbk__times" aria-label={t('Time', locale)} aria-busy={loading}>
          <header>
            <h4>{day ? long(day) : t('Time', locale)}</h4>
            {!loading && slots.length > 0 && <small>{t(slots.length === 1 ? '1 free time' : '{count} free times', locale).replace('{count}', String(slots.length))}</small>}
          </header>
          <div className="vbk__times-in" key={day} ref={box}>
            {loading ? (
              <>
                <p className="sr-only" role="status">{t('Loading times…', locale)}</p>
                <div className="vbk__slots" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
              </>
            ) : failed ? (
              <div className="vbk__none" role="alert">
                <p>{t("We couldn't load the times. Check your internet.", locale)}</p>
                <button type="button" className="home-btn home-btn--ghost" onClick={onRetry}>{t('Try again', locale)}</button>
              </div>
            ) : slots.length === 0 ? (
              <div className="vbk__none">
                <p>{t('No open times on {day}.', locale).replace('{day}', day ? long(day) : '')}</p>
                {/* a long visit may not fit between other bookings, or between opening and closing */}
                {minutes >= 240 && <p>{t('Your services take {time}. Fewer services may open more times.', locale).replace('{time}', durationLabel(minutes, locale))}</p>}
                {next && <button type="button" className="home-btn home-btn--ghost" onClick={() => onDay(next)}>{t('See {day}', locale).replace('{day}', long(next))}</button>}
              </div>
            ) : <>{parts.map((part) => (
              <Fragment key={part.label}>
              {part.offFirst && off && <div><OffRow off={off} locale={locale} /></div>}
              <div role="group" aria-label={t(part.label, locale)}>
                <h5><Icon name={part.label === 'Evening' ? 'moon' : 'sun'} size={16} />{t(part.label, locale)}</h5>
                <div className="vbk__slots">
                  {part.slots.map((s, i) => (
                    <Fragment key={s}>
                      {i === part.offAt && off && <OffRow off={off} locale={locale} />}
                      {!slots.includes(s)
                        ? <button type="button" disabled><s>{timeLabel(s, locale)}</s><small>{t(taken.includes(s) ? 'Booked' : 'Too short', locale)}</small></button>
                        : <button type="button" aria-pressed={s === time} onClick={() => onTime(s)}>{timeLabel(s, locale)}</button>}
                    </Fragment>
                  ))}
                </div>
              </div>
              </Fragment>
            ))}{offLast && off && <div><OffRow off={off} locale={locale} /></div>}</>}
          </div>
        </section>
      </div>
    </>
  );
}
