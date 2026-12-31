'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { BusinessHour } from '@/lib/supabase/types';
import { locationDirections, type SalonLocation } from '@/lib/salon-locations';
import { bookHref, useBookingEnabled, useBookingPaused } from '@/components/booking/booking-provider';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import { whatsappNumber } from '@/lib/whatsapp';
import { holidayName } from '@/lib/i18n/holiday-name';
import { t } from '@/lib/i18n/translations';
import { isOpenAt } from '@/lib/availability';
import { minutesToLabel } from '@/lib/format';
import { DAYS, OPENING_HOURS } from '@/lib/salon-content';
import { SectionMark } from '@/components/home/section-mark';

/** The salon's clock (Sri Lanka, UTC+5:30), whatever the visitor's time zone. */
function salonNow(): { minutes: number; date: Date } {
  const now = new Date();
  const lk = new Date(now.getTime() + now.getTimezoneOffset() * 60_000 + 5.5 * 3_600_000);
  return { minutes: lk.getHours() * 60 + lk.getMinutes(), date: lk };
}

/** Open or closed right now, with the salon's time and date. Null until mounted (no hydration mismatch). */
function useSalonNow() {
  const [now, setNow] = useState<{ open: boolean; minutes: number; ymd: string } | null>(null);
  useEffect(() => {
    const check = () => {
      const { minutes, date } = salonNow();
      const ymd = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      setNow({ open: isOpenAt(OPENING_HOURS, minutes), minutes, ymd });
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

/** "6 AM": the hour without ":00", to keep the hours compact. */
function shortTime(minutes: number, locale: string) {
  return minutesToLabel(minutes, locale).replace(':00', '');
}

type Span = [from: number, to: number];
type DayHours = { open_minute: number; close_minute: number; break_start_minute?: number | null; break_end_minute?: number | null };
/** A day's hours as one stretch, or two when there is a break. */
function spansOf(h: DayHours): Span[] {
  return h.break_start_minute != null && h.break_end_minute != null
    ? [[h.open_minute, h.break_start_minute], [h.break_end_minute, h.close_minute]]
    : [[h.open_minute, h.close_minute]];
}

const SHORT_DAYS_SI = ['ඉරිදා', 'සඳුදා', 'අඟහ', 'බදාදා', 'බ්‍රහස්', 'සිකු', 'සෙන'];

/** One labelled bar on the day's timeline: its times as text, the stretches drawn to scale, and a "now" marker. */
function HoursLane({ label, kind, spans, axis, nowAt, locale }: {
  label: string; kind: 'open' | 'book'; spans: Span[]; axis: Span; nowAt: number | null; locale: string;
}) {
  const pct = (m: number) => ((m - axis[0]) / (axis[1] - axis[0])) * 100;
  return (
    <div className={`vday__lane is-${kind}${spans.length ? '' : ' is-off'}`}>
      <p className="vday__text">
        <span>{label}</span>
        <b>{spans.length ? spans.map(([a, b]) => <span key={a}>{shortTime(a, locale)} – {shortTime(b, locale)}</span>) : t('Closed', locale)}</b>
      </p>
      <div className="vday__bar" aria-hidden="true">
        {spans.map(([a, b]) => <i key={a} style={{ left: `${pct(a)}%`, width: `${pct(b) - pct(a)}%` }} />)}
        {nowAt != null && nowAt >= axis[0] && <em style={{ left: `${pct(nowAt)}%` }} />}
      </div>
    </div>
  );
}

/**
 * Home "visit" section: both salons at a glance, each as a card with its map,
 * phone, hours, and its own Directions and WhatsApp. The hours are a strip of
 * the next 7 days (closed days from admin marked) over a timeline of the picked
 * day: opening hours, plus online booking times for Pasyala. Picking a day
 * changes both cards. On phones the cards stack.
 */
export function LocationPreview({ locations, locale, bookingHours, phoneOther, closures = [], mark }: {
  locations: SalonLocation[]; locale: string; bookingHours: BusinessHour[]; phoneOther: string;
  /** closed days set in admin (Holidays), next two weeks */
  closures?: { date: string; name: string }[]; mark?: boolean;
}) {
  const now = useSalonNow();
  const paused = useBookingPaused(); // each card has its own WhatsApp for that
  const bookingEnabled = useBookingEnabled() && !paused;
  const waText = encodeURIComponent(t("Hi Vero Salon, I'd like to book an appointment!", locale));
  const closedOn = new Map(closures.map((c) => [c.date, holidayName(c.name, locale)]));
  // the next 7 days from today (salon time); before mount, Monday to Sunday without dates
  const week = now
    ? Array.from({ length: 7 }, (_, i) => {
        const d = new Date(`${now.ymd}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + i);
        const ymd = d.toISOString().slice(0, 10);
        return { ymd, dow: d.getUTCDay(), date: d.getUTCDate() as number | null, closed: closedOn.get(ymd) ?? null };
      })
    : DAYS.map((x) => ({ ymd: String(x.dow), dow: x.dow as number, date: null, closed: null }));
  const [picked, setPicked] = useState<string | null>(null);
  const day = week.find((d) => d.ymd === picked) ?? week[0]!;
  const isToday = !!now && day.ymd === now.ymd;
  const dayName = (dow: number) => t(DAYS.find((x) => x.dow === dow)?.label ?? '', locale);
  const dayTitle = isToday ? t('Today', locale) : `${dayName(day.dow)} ${day.date ?? ''}`.trim();

  const bookingRow = bookingHours.find((d) => d.day_of_week === day.dow);
  const openSpans = day.closed ? [] : spansOf(OPENING_HOURS);
  const bookSpans = day.closed || !bookingRow || bookingRow.is_closed ? [] : spansOf(bookingRow);
  // one scale for every day, starting at the 6-hour mark before the earliest opening
  const earliest = Math.min(OPENING_HOURS.open_minute, ...bookingHours.filter((d) => !d.is_closed).map((d) => d.open_minute));
  const axis: Span = [Math.floor(earliest / 360) * 360, 1440];
  const ticks = Array.from({ length: (axis[1] - axis[0]) / 360 + 1 }, (_, i) => axis[0] + i * 360);

  const openNow = !!now?.open && !closedOn.has(now.ymd); // a closed day in admin wins over the usual hours

  // each card has its own WhatsApp, so the floating one steps aside while this section is at the bottom of the screen
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!section.current) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(([e]) => root.classList.toggle('visit-in-view', !!e?.isIntersecting), { rootMargin: '-70% 0px -5% 0px' });
    io.observe(section.current);
    return () => { io.disconnect(); root.classList.remove('visit-in-view'); };
  }, []);

  return (
    <section ref={section} className="home-section salon-home-visit vvisit-section" id="visit">
      {mark ? <SectionMark icon="clock" title={t('Come say hello', locale)} detail={t('Two salons, one warm welcome', locale)} variant="accent" /> : null}
      <div className="home-wrap">
        <div className="vvisit__top home-reveal">
          <div className="vvisit__intro">
            <h2 className="home-h">{t('Make a little', locale)} <em>{t('time for you.', locale)}</em></h2>
            <p className="vvisit__lead">{t('Two salons, one warm welcome', locale)}</p>
          </div>
          <div className="vvisit__aside">
            <p className={`vvisit__status${now ? (openNow ? ' is-open' : ' is-closed') : ''}`} aria-live="polite">
              <i aria-hidden="true" />{now ? t(openNow ? 'Open now' : 'Closed now', locale) : t('Checking status...', locale)}
            </p>
            <Link href="/visit" className="vvisit__more">{t('Explore our locations', locale)}<Icon name="chevron" size={15} /></Link>
          </div>
        </div>

        <div className="vvisit">
          {locations.map((location) => {
            const phones = [location.phone, ...(location.onlineBooking && phoneOther ? [phoneOther] : [])];
            const wa = whatsappNumber(location.phone);
            const canBook = location.onlineBooking && bookingEnabled;
            return (
              <article className="vsalon home-reveal" key={location.id}>
                <div className="vsalon__map">
                  <iframe src={location.mapEmbedUrl} title={`${t('Map showing', locale)} Vero Salon ${t(location.name, locale)}`}
                    loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                </div>
                <div className="vsalon__body">
                  <div className="vsalon__title">
                    <div>
                      <h3>{t(location.name, locale)}</h3>
                      <p className="vsalon__addr">{t(location.address, locale)}</p>
                    </div>
                    {/* both salons take walk-ins; Pasyala also books online */}
                    <div className="vsalon__tags">
                      <span className="vsalon__tag"><Icon name="people" size={13} />{t('Walk-ins welcome', locale)}</span>
                      {canBook && <Link href={bookHref()} className="vsalon__tag is-book"><Icon name="calendar" size={13} />{t('Book online', locale)}<Icon name="chevron" size={12} /></Link>}
                    </div>
                  </div>

                  <p className="vsalon__call">
                    <Icon name="phone" size={14} />
                    {phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>)}
                  </p>

                  <div className="vday">
                    <div className="vday__strip" role="group" aria-label={t('Pick a day to see the times', locale)}>
                      {week.map((d) => (
                        <button type="button" key={d.ymd} aria-pressed={d.ymd === day.ymd} onClick={() => setPicked(d.ymd)}
                          className={`vday__day${d.closed ? ' is-closed' : ''}${d.ymd === now?.ymd ? ' is-today' : ''}`}
                          aria-label={`${dayName(d.dow)} ${d.date ?? ''}${d.closed ? `, ${t('Closed', locale)}` : ''}`}>
                          <span>{locale === 'si' ? SHORT_DAYS_SI[d.dow] : dayName(d.dow).slice(0, 3)}</span>
                          <b>{d.date ?? '·'}</b>
                        </button>
                      ))}
                    </div>
                    <div className="vday__info" key={day.ymd} aria-live="polite">
                      <p className="vday__title"><b>{dayTitle}</b>{day.closed && <span>{day.closed}</span>}</p>
                      <HoursLane label={t('Hours', locale)} kind="open" spans={openSpans} axis={axis} nowAt={isToday ? now.minutes : null} locale={locale} />
                      {canBook && <HoursLane label={t('Online booking', locale)} kind="book" spans={bookSpans} axis={axis} nowAt={isToday ? now.minutes : null} locale={locale} />}
                      <div className="vday__axis" aria-hidden="true">{ticks.map((m) => <span key={m}>{shortTime(m, locale)}</span>)}</div>
                      {!location.onlineBooking && <p className="vday__note"><Icon name="people" size={14} />{t('No booking needed, just drop in.', locale)}</p>}
                    </div>
                  </div>

                  <div className="vsalon__actions">
                    <a href={locationDirections(location)} className="home-btn home-btn--primary" target="_blank" rel="noopener noreferrer">
                      <Icon name="pin" size={16} />{t('Directions', locale)}
                    </a>
                    {wa && (
                      <a href={`https://wa.me/${wa}?text=${waText}`} className="home-btn vsalon__wa" target="_blank" rel="noopener noreferrer"
                        aria-label={`${t('WhatsApp', locale)} ${t(location.name, locale)}`}>
                        <WhatsAppIcon size={17} />{t('WhatsApp', locale)}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {/* phones: the locations link sits under the cards instead of beside the status */}
        <Link href="/visit" className="vvisit__more vvisit__more--end">{t('Explore our locations', locale)}<Icon name="chevron" size={15} /></Link>
      </div>
    </section>
  );
}
