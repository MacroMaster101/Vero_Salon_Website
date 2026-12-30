'use client';
import { useRef, useState, type CSSProperties } from 'react';
import { GoogleCard, RateDialog, ReviewCard, SALON_NAME, Stars, type GoogleListing } from '@/components/home/guest-reviews';
import { ImgSlot } from '@/components/site/img-slot';
import type { ReviewMe } from '@/lib/review-face';
import { ReviewGuest } from '@/components/site/review-guest';
import { ReviewRows } from '@/components/site/review-rows';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';
import { REVIEW_SALONS, type ReviewSalon } from '@/lib/salon-reviews';
import type { GuestReview, GuestSummaries } from '@/lib/queries';

type Place = 'all' | ReviewSalon;
const PAGE = 6;

/**
 * Every guest review on one board. The star bars double as the filter (tap
 * "5" to read only five-star visits), next to a salon switch, and the newest
 * come first. Four or more drift past in rows; "Read all reviews" opens a still list a
 * few at a time, and "Show less" goes back to the rows. Styles: reviews-page.css.
 */
export function ReviewBoard({ items, summaries, google, me }: { me: ReviewMe | null; items: GuestReview[]; summaries: GuestSummaries; google: Record<ReviewSalon, GoogleListing> }) {
  const tr = useT();
  const [place, setPlace] = useState<Place>('all');
  const [stars, setStars] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [all, setAll] = useState(false);
  const [rate, setRate] = useState(false);
  const summary = summaries[place];
  const here = items.filter((r) => place === 'all' || r.location === place);
  const shown = here.filter((r) => stars === null || r.rating === stars);
  const slides = shown.length >= 4; // fewer simply sit still, side by side
  const moving = slides && !all;
  const scene = moving || Math.min(shown.length, limit) > 4; // the reviews are longer than the scores beside them
  const main = useRef<HTMLDivElement>(null);
  function less() {
    setAll(false);
    setLimit(PAGE);
    // the list was taller, so bring the rows back into view
    if (main.current && main.current.getBoundingClientRect().top < 90) main.current.scrollIntoView({ block: 'start' });
  }
  const most = Math.max(1, ...summary.counts);
  const score = summary.average != null && summary.count > 0 ? summary.average.toFixed(1) : null;
  const outOf = (n: string | number) => tr('{rating} out of 5').replace('{rating}', String(n));

  return (
    <>
      <header className="vsay__head">
        <div className="vsay__photo"><ImgSlot src="/images/pages/guest-smile.webp" alt={tr('Two guests laughing together in the salon')} priority sizes="(max-width: 1023px) 100vw, 56vw" /></div>
        <div className="vsay__intro">
          <h1>{tr('What guests say')}</h1>
          <p>{tr('Real words from people who sat in our chairs.')}</p>
          <button type="button" className="home-btn home-btn--primary" onClick={() => setRate(true)}><Icon name="star" size={17} />{tr('Rate your visit')}</button>
        </div>
      </header>

      <div className="vsay">
        <aside className={`vsay__side${scene ? ' has-guest' : ''}${moving ? ' is-still' : ''}`}>
          <div className="vsay__places" role="group" aria-label={tr('Choose a salon')}>
            {(['all', ...REVIEW_SALONS] as const).map((p) => <button key={p} type="button" aria-pressed={place === p} onClick={() => { setPlace(p); setStars(null); setLimit(PAGE); }}>{p === 'all' ? tr('All') : tr(SALON_NAME[p])}</button>)}
          </div>
          {score && <p className="vsay__score"><b>{score}</b><span><Stars value={Number(score)} size={19} label={outOf(score)} /><small>{tr('from {count} reviews on our site').replace('{count}', String(summary.count))}</small></span></p>}
          {score && (
            <ul className="vsay__bars" aria-label={tr('Filter by stars')}>
              {[5, 4, 3, 2, 1].map((n) => {
                const count = summary.counts[n - 1] ?? 0;
                return (
                  <li key={n}>
                    <button type="button" aria-pressed={stars === n} disabled={!here.some((r) => r.rating === n)} onClick={() => { setStars(stars === n ? null : n); setLimit(PAGE); }} aria-label={`${outOf(n)}: ${count}`}>
                      <span>{n} ★</span><i style={{ '--w': `${(count / most) * 100}%` } as CSSProperties} /><span>{count}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {stars !== null && <button type="button" className="vsay__clear" onClick={() => setStars(null)}><Icon name="xmark" size={14} />{tr('Show all stars')}</button>}
          <div className="vsay__google">{REVIEW_SALONS.map((s) => <GoogleCard key={s} salon={s} listing={google[s]} />)}</div>
          {scene && <ReviewGuest />}
        </aside>

        <div className="vsay__main" ref={main}>
          {moving
            ? <><ReviewRows key={`${place}-${stars}`} items={shown} /><button type="button" className="home-btn home-btn--ghost vsay__more" onClick={() => setAll(true)}>{tr('Read all reviews')}</button></>
            : shown.length > 0
            ? <div className={`vsay__wall${slides ? '' : ' is-few'}`} key={`${place}-${stars}`}>{shown.slice(0, limit).map((r) => <ReviewCard key={r.id} r={r} />)}</div>
            : <div className="vsay__none"><h2>{place === 'all' || summary.count > 0 ? tr('No written reviews here yet') : tr('Be the first to review {salon}').replace('{salon}', tr(SALON_NAME[place]))}</h2><p>{tr('Tell others how your cut, colour or treatment went. It takes a minute.')}</p><button type="button" className="home-btn home-btn--ghost" onClick={() => setRate(true)}>{tr('Rate your visit')}</button></div>}
          {!moving && slides && (
            <div className="vsay__acts">
              {shown.length > limit && <button type="button" className="home-btn home-btn--ghost" onClick={() => setLimit(limit + PAGE)}>{tr('Show more reviews')}</button>}
              <button type="button" className="vsay__clear" onClick={less}>{tr('Show less')}</button>
            </div>
          )}
        </div>
      </div>
      <RateDialog open={rate} onClose={() => setRate(false)} salon={place === 'all' ? null : place} me={me} />
    </>
  );
}
