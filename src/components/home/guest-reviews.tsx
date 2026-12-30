'use client';
import { useEffect, useRef, useState, useTransition, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import { Icon } from '@/components/ui/icon';
import { ReviewFace } from '@/components/ui/review-face';
import { newFace, nextFace, type ReviewMe } from '@/lib/review-face';
import { useLocale, useT } from '@/lib/i18n/locale-context';
import { dateText } from '@/lib/visit-time';
import { submitSalonReview } from '@/app/(site)/review-actions';
import { REVIEW_SALONS, SALON_REVIEW_LIMITS, STAR_WORDS, type ReviewSalon } from '@/lib/salon-reviews';
import type { GuestReview, GuestSummaries } from '@/lib/queries';

export const SALON_NAME: Record<ReviewSalon, string> = { pasyala: 'Pasyala', kaleliya: 'Kaleliya' };

/** Five stars filled to a fraction (4.6 → the fifth star 60% filled). */
export function Stars({ value, size = 18, label }: { value: number; size?: number; label?: string }) {
  return <span className="vrev-stars" style={{ '--fill': `${(value / 5) * 100}%`, fontSize: `${size / 16}rem` } as CSSProperties}
    {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
    <span>★★★★★</span><span className="vrev-stars__on">★★★★★</span>
  </span>;
}

export function ReviewCard({ r, hidden }: { r: GuestReview; hidden?: boolean }) {
  const tr = useT();
  const locale = useLocale();
  return <figure className="vrev-card" aria-hidden={hidden || undefined}>
    <span className="vrev-card__mark" aria-hidden="true">&ldquo;</span>
    <Stars value={r.rating} size={14} label={tr('{rating} out of 5').replace('{rating}', String(r.rating))} />
    <blockquote>{r.comment}</blockquote>
    <figcaption>
      <ReviewFace photo={r.photo} face={r.face} size={40} />
      <span className="vrev-card__who"><span className="vrev-card__name"><b>{r.name}</b>{r.verified && <span className="vrev-card__ok"><Icon name="check" size={11} />{tr('Verified visit')}</span>}</span><small>{r.stylist_name ? `${tr('with')} ${r.stylist_name}` : tr('Salon visit')}<span className="vrev-card__at"><Icon name="pin" size={11} />{tr(SALON_NAME[r.location])}</span></small></span>
      <time dateTime={r.created_at}>{dateText(r.created_at, locale, { day: 'numeric', month: 'short', year: 'numeric' })}</time>
    </figcaption>
  </figure>;
}

/** The rate-your-visit popup: a big star picker, name and a few words. Guests get a drawn face they can change;
    someone signed in gets their name and picture filled in. */
export function RateDialog({ open, onClose, salon: preset, me }: { open: boolean; onClose: () => void; salon: ReviewSalon | null; me: ReviewMe | null }) {
  const tr = useT();
  const [picked, setSalon] = useState<ReviewSalon | null>(null);
  const salon = picked ?? preset;
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [face, setFace] = useState(() => newFace());
  const own = !!(me?.photo || me?.face); // a picture from their profile, so none to change here
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, start] = useTransition();
  const shown = hover || rating;

  function close() {
    onClose();
    // reset after the popup has gone, so it never flashes back to the form
    window.setTimeout(() => { setSalon(null); setRating(0); setHover(0); setComment(''); setFace(newFace()); setError(null); setDone(false); }, 200);
  }

  function onKeyStars(e: React.KeyboardEvent) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setRating((v) => Math.min(5, v + 1)); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setRating((v) => Math.max(1, v - 1)); }
  }

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!salon) { setError(tr('Please choose the salon you visited.')); return; }
    if (!rating) { setError(tr('Please choose a star rating.')); return; }
    const fd = new FormData(e.currentTarget);
    setError(null);
    start(async () => {
      const res = await submitSalonReview({ name: String(fd.get('name') ?? ''), location: salon, rating, comment, face, website: String(fd.get('website') ?? '') });
      if (res.ok) setDone(true); else setError(tr(res.message));
    });
  }

  return <Modal open={open} onClose={close} title={done ? tr('Thank you!') : tr('Rate your visit')}>
    {done ? <div className="vrate__done">
      <span className="vrate__tick" aria-hidden="true"><Icon name="check" size={30} /></span>
      <p>{tr('Your review is with the salon now. It will show here once they have read it.')}</p>
      <button type="button" className="home-btn home-btn--primary" onClick={close}>{tr('Done')}</button>
    </div> : <form className="vrate" onSubmit={send} noValidate>
      <div className="vrate__salons" role="radiogroup" aria-label={tr('Which salon did you visit?')}>
        {REVIEW_SALONS.map((s) => <button key={s} type="button" role="radio" aria-checked={salon === s}
          className={`vrate__salon${salon === s ? ' is-on' : ''}`} onClick={() => { setSalon(s); setError(null); }}>
          <Icon name="pin" size={14} />{tr(SALON_NAME[s])}
        </button>)}
      </div>
      <div className="vrate__stars" role="radiogroup" aria-label={tr('Your rating')} onMouseLeave={() => setHover(0)} onKeyDown={onKeyStars}>
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} – ${tr(STAR_WORDS[n - 1]!)}`}
          tabIndex={(rating || 1) === n ? 0 : -1}
          className={`vrate__star${n <= shown ? ' is-on' : ''}${n === rating ? ' is-picked' : ''}`} style={{ '--n': n } as CSSProperties}
          onMouseEnter={() => setHover(n)} onFocus={() => setHover(0)} onClick={() => { setRating(n); setError(null); }}>★</button>)}
      </div>
      <p className="vrate__word" aria-live="polite">{shown ? tr(STAR_WORDS[shown - 1]!) : tr('Tap a star')}</p>
      <div className="vrate__who">
        {own ? <ReviewFace photo={me!.photo} face={me!.face} size={52} />
          : <button type="button" className="vrate__face" onClick={() => setFace(nextFace)} aria-label={tr('Show another face')} title={tr('Show another face')}>
            <ReviewFace photo="" face={face} size={52} /><span><Icon name="sync" size={12} /></span>
          </button>}
        <label className="vrate__field"><span>{tr('Your name')}</span>
          <input name="name" required maxLength={SALON_REVIEW_LIMITS.name} defaultValue={me?.name.slice(0, SALON_REVIEW_LIMITS.name)} autoComplete="given-name" placeholder={tr('How it shows on the site')} />
        </label>
        <small>{tr(own ? 'This name and picture show with your review.' : 'This name and face show with your review. Tap the face for another.')}</small>
      </div>
      <label className="vrate__field"><span>{tr('Your words')} <i>{tr('(optional)')}</i></span>
        <textarea name="comment" rows={4} maxLength={SALON_REVIEW_LIMITS.comment} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={tr('What did you have done, and how did it go?')} />
        <small className="vrate__count">{comment.length}/{SALON_REVIEW_LIMITS.comment}</small>
      </label>
      {/* left empty by people; bots fill it in */}
      <input className="vrate__trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {error && <p className="vrate__error" role="alert">{error}</p>}
      <button type="submit" className="home-btn home-btn--primary vrate__send" disabled={busy}>{busy ? tr('Sending…') : tr('Send review')}</button>
      <p className="vrate__note">{tr('Reviews show on the site after the salon has read them.')}</p>
    </form>}
  </Modal>;
}

/** A moving column needs enough cards to fill the wall before it repeats, then
    the whole set twice so the -50% loop joins up with no gap. */
function loopSet(col: GuestReview[], moving: boolean) {
  if (!moving || col.length === 0) return col;
  const set = Array.from({ length: Math.ceil(4 / col.length) }, () => col).flat();
  return [...set, ...set];
}

export type GoogleListing = { rating: string; url: string };

/** A salon's own Google listing: its rating (when set in admin) and a link to it. */
export function GoogleCard({ salon, listing }: { salon: ReviewSalon; listing: GoogleListing }) {
  const tr = useT();
  return <a className="vgcard" href={listing.url} target="_blank" rel="noopener noreferrer"
    aria-label={`${tr(SALON_NAME[salon])}: ${listing.rating ? `${listing.rating} ${tr('on Google')}` : tr('Reviews on Google')}`}>
    <span className="vgcard__top"><Icon name="pin" size={13} />{tr(SALON_NAME[salon])}<Icon name="external" size={13} className="vgcard__go" /></span>
    {listing.rating
      ? <span className="vgcard__rate"><b>{listing.rating}</b><Stars value={Number(listing.rating)} size={12} /></span>
      : <span className="vgcard__rate is-none">{tr('No rating yet')}</span>}
    <small>{tr('on Google')}</small>
  </a>;
}

export function GuestReviews({ items: allItems, summaries, google, title, more, me }: {
  items: GuestReview[]; summaries: GuestSummaries; google: Record<ReviewSalon, GoogleListing>; title: string;
  me: ReviewMe | null;
  /** link to every review */
  more?: ReactNode;
}) {
  const tr = useT();
  const [rateOpen, setRateOpen] = useState(false);
  const [place, setPlace] = useState<'all' | ReviewSalon>('all');
  const items = place === 'all' ? allItems : allItems.filter((r) => r.location === place);
  const summary = summaries[place];
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  // bars fill and the score counts up once the section is in view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const hasSite = summary.count > 0 && summary.average != null;
  // with no reviews on the site yet, the salon's own Google rating stands in
  // (Pasyala's for "All", as the main salon); each salon links to its own listing
  const googleFor = place === 'all' ? 'pasyala' : place;
  const score = hasSite ? summary.average!.toFixed(1) : google[googleFor].rating;
  const scoreNum = Number(score) || 0;
  const listings = place === 'all' ? REVIEW_SALONS : [place];
  const most = Math.max(1, ...summary.counts);
  // two columns that drift in opposite directions; each is doubled so it loops
  const moving = items.length >= 4;
  const cols = moving ? [items.filter((_, i) => i % 2 === 0), items.filter((_, i) => i % 2 === 1)] : [items];

  return <div className={`vrev${seen ? ' is-in' : ''}`} ref={root}>
    <div className="vrev__score home-reveal">
      <h2 className="home-h vrev__title">{title}</h2>
      <p className="vrev__lead">{tr('Real words from people who sat in our chairs.')}</p>
      <div className="vrev__switch" role="tablist" aria-label={tr('Choose a salon')}>
        {(['all', ...REVIEW_SALONS] as const).map((p) => <button key={p} type="button" role="tab" aria-selected={place === p}
          className={`vrev__tab${place === p ? ' is-on' : ''}`} onClick={() => setPlace(p)}>
          {p === 'all' ? tr('All') : <><Icon name="pin" size={13} />{tr(SALON_NAME[p])}</>}
          <span>{summaries[p].count}</span>
        </button>)}
      </div>
      {score ? <div className="vrev__big">
        <strong>{score}</strong>
        <div><Stars value={scoreNum} size={22} label={tr('{rating} out of 5').replace('{rating}', score)} /><span>{hasSite
          ? tr('from {count} reviews on our site').replace('{count}', String(summary.count))
          : place === 'all' ? `${tr('Google rating')}, ${tr('Pasyala')}` : tr('Google rating')}</span></div>
      </div> : <p className="vrev__none">{tr('No ratings here yet.')}</p>}
      {hasSite && <ul className="vrev__bars" aria-label={tr('How guests rated us')}>
        {[5, 4, 3, 2, 1].map((s, i) => { const c = summary.counts[s - 1] ?? 0; return <li key={s} style={{ '--w': `${(c / most) * 100}%`, '--d': `${i * 90}ms` } as CSSProperties}>
          <span>{s}★</span><i aria-hidden="true"><b /></i><span>{c}</span>
        </li>; })}
      </ul>}
      <div className="vrev__actions">
        <button type="button" className="home-btn home-btn--primary" onClick={() => setRateOpen(true)}><Icon name="star" size={16} />{tr('Rate your visit')}</button>
        {items.length > 0 && more}
        {/* each salon's own Google listing, as a small card */}
        <div className={`vrev__glinks${listings.length > 1 ? ' is-two' : ''}`}>{listings.map((s) => <GoogleCard key={s} salon={s} listing={google[s]} />)}</div>
      </div>
    </div>

    <div className={`vrev__wall${moving ? ' is-moving' : ''}${items.length === 0 ? ' is-empty' : ''}`}>
      {items.length === 0 ? <div className="vrev__first home-reveal">
        <span aria-hidden="true">&ldquo;</span>
        <h3>{place === 'all' ? tr('Be the first to share your visit') : tr('Be the first to review {salon}').replace('{salon}', tr(SALON_NAME[place]))}</h3>
        <p>{tr('Tell others how your cut, colour or treatment went. It takes a minute.')}</p>
        <button type="button" className="home-btn home-btn--ghost" onClick={() => setRateOpen(true)}>{tr('Rate your visit')}</button>
      </div> : cols.map((col, c) => <div className={`vrev__col vrev__col--${c}`} key={`${place}-${c}`} style={{ '--dur': `${Math.max(32, Math.max(col.length, 4) * 9)}s` } as CSSProperties}>
        <div className="vrev__track">
          {loopSet(col, moving).map((r, i, all) => <ReviewCard r={r} key={`${r.id}-${i}`} hidden={moving && i >= all.length / 2} />)}
        </div>
      </div>)}
    </div>

    <RateDialog open={rateOpen} onClose={() => setRateOpen(false)} salon={place === 'all' ? null : place} me={me} />
  </div>;
}
