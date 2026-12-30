'use client';
import { useState, useTransition } from 'react';
import { StarRow } from '@/components/reviews/star-row';
import { approveSalonReview, blockSalonReviewer, deleteSalonReview, hideSalonReview, setSalonReviewVerified, showSalonReview, unblockSalonReviewer } from './actions';
import { ReviewFace } from '@/components/ui/review-face';
import { Icon } from '@/components/ui/icon';
import { useLocale, useT } from '@/lib/i18n/locale-context';
import { dateText } from '@/lib/visit-time';
import { useConfirm } from '@/components/ui/confirm-dialog';

export type SalonReviewRow = {
  id: string; name: string; rating: number; comment: string; location: 'pasyala' | 'kaleliya';
  status: 'pending' | 'approved' | 'hidden'; created_at: string;
  photo: string; face: string;
  /** a finished booking, or the owner said they came */
  verified: boolean;
  signedIn: boolean;
  /** the sender's connection is blocked */
  blocked: boolean;
  /** false for rows saved without a connection record (they can only be deleted) */
  canBlock: boolean;
};

const STATUS_LABEL = { pending: 'Waiting for approval', approved: 'On the site', hidden: 'Hidden' } as const;

/** Home-page salon reviews: approve, hide or show, block the sender, delete. */
export function SalonReviewsList({ reviews }: { reviews: SalonReviewRow[] }) {
  const tr = useT();
  const locale = useLocale();
  const [items, setItems] = useState(reviews);
  // a refresh from the server (say, a new review came in) replaces the list
  const [from, setFrom] = useState(reviews);
  if (from !== reviews) { setFrom(reviews); setItems(reviews); }
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const [ask, dialog] = useConfirm();
  const waiting = items.filter((r) => r.status === 'pending').length;

  const patch = (ids: string[], change: Partial<SalonReviewRow>) =>
    setItems((list) => list.map((x) => (ids.includes(x.id) ? { ...x, ...change } : x)));

  function run<T extends { ok: true } | { error: string }>(job: () => Promise<T>, done: (res: Extract<T, { ok: true }>) => void) {
    setError(null);
    start(async () => {
      const res = await job();
      if ('ok' in res) done(res as Extract<T, { ok: true }>);
      else setError(tr(res.error));
    });
  }

  const approve = (r: SalonReviewRow) => run(() => approveSalonReview(r.id), () => patch([r.id], { status: 'approved' }));
  const hide = (r: SalonReviewRow) => run(() => hideSalonReview(r.id), () => patch([r.id], { status: 'hidden' }));
  const show = (r: SalonReviewRow) => run(() => showSalonReview(r.id), () => patch([r.id], { status: 'approved' }));

  async function verify(r: SalonReviewRow) {
    const verified = !r.verified;
    if (verified && !(await ask({ message: `${r.name}: ${tr('Show a “Verified visit” label on this review? Only do this for a guest you know came to the salon.')}`, confirmLabel: 'Mark as verified' }))) return;
    run(() => setSalonReviewVerified(r.id, verified), () => patch([r.id], { verified }));
  }

  async function block(r: SalonReviewRow) {
    if (!(await ask({ message: `${r.name}: ${tr('Block this person? All their reviews are hidden, and new ones from the same connection are quietly ignored.')}`, confirmLabel: 'Block' }))) return;
    run(() => blockSalonReviewer(r.id), (res) => patch(res.ids, { status: 'hidden', blocked: true }));
  }
  const unblock = (r: SalonReviewRow) => run(() => unblockSalonReviewer(r.id), (res) => patch(res.ids, { blocked: false }));

  async function remove(r: SalonReviewRow) {
    if (!(await ask({ message: `${r.name}: ${tr('Delete this review? It is removed from the site.')}${r.blocked ? ` ${tr('This person stays blocked, and you can’t unblock them once their reviews are deleted.')}` : ''}`, confirmLabel: 'Delete' }))) return;
    run(() => deleteSalonReview(r.id), () => setItems((list) => list.filter((x) => x.id !== r.id)));
  }

  return (
    <section style={{ marginBottom: '2.125rem' }}>
      {dialog}
      <h2 className="asec-title" style={{ marginBottom: '0.25rem' }}>{tr('Salon reviews')}{waiting > 0 && <span className="asec-count" title={tr('Waiting for approval')}>{waiting}</span>}</h2>
      <p className="step__hint" style={{ margin: '0 0 0.875rem' }}>{tr('Left by visitors on the home page. They show on the site only after you approve them. Hide takes one off the site; Block hides everything that person sent and ignores new ones.')}</p>
      {error && <p className="step__hint" style={{ color: 'var(--error)' }}>{error}</p>}
      {items.length === 0 ? <p className="step__hint">{tr('No salon reviews yet.')}</p> : (
        <ul className="review-list review-list--desk">
          {items.map((r) => (
            <li key={r.id} className={`review sreview sreview--${r.status}`}>
              <div className="review__head">
                <b className="review__name sreview__who"><ReviewFace photo={r.photo} face={r.face} />{r.name} · <span style={{ color: 'var(--accent-text)' }}>{tr(r.location === 'kaleliya' ? 'Kaleliya' : 'Pasyala')}</span></b>
                <StarRow rating={r.rating} />
              </div>
              {!!r.comment && <p className="review__comment">{r.comment}</p>}
              <div className="review__foot sreview__foot">
                <span className="review__date">
                  {dateText(r.created_at, locale, { day: 'numeric', month: 'short', year: 'numeric' })}
                  <span className={`sreview__tag sreview__tag--${r.status}`}>{tr(STATUS_LABEL[r.status])}</span>
                  {r.verified && <span className="sreview__tag sreview__tag--approved">{tr('Verified visit')}</span>}
                  <span className="sreview__tag">{tr(r.signedIn ? 'Signed in' : 'Not signed in')}</span>
                  {r.blocked && <span className="sreview__tag sreview__tag--blocked">{tr('Blocked')}</span>}
                </span>
                <span className="sreview__btns">
                  {r.status === 'pending' && <button type="button" className="afm-soft afm-soft--go" disabled={busy} onClick={() => approve(r)}>{tr('Approve')}</button>}
                  {r.status === 'approved' && <button type="button" className="afm-soft" disabled={busy} onClick={() => hide(r)}>{tr('Hide')}</button>}
                  {r.status === 'hidden' && !r.blocked && <button type="button" className="afm-soft" disabled={busy} onClick={() => show(r)}>{tr('Show again')}</button>}
                  {!r.blocked && <button type="button" className="afm-soft" disabled={busy} onClick={() => verify(r)}>{tr(r.verified ? 'Remove verified' : 'Mark as verified')}</button>}
                  {r.canBlock && (r.blocked
                    ? <button type="button" className="afm-soft" disabled={busy} onClick={() => unblock(r)}>{tr('Unblock')}</button>
                    : <button type="button" className="afm-soft" disabled={busy} onClick={() => block(r)}>{tr('Block')}</button>)}
                  <button type="button" className="afm-icon afm-icon--danger" disabled={busy} onClick={() => remove(r)} aria-label={tr('Delete')} title={tr('Delete')}><Icon name="trash" size={15} /></button>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <h2 className="asec-title" style={{ margin: '2.125rem 0 0.25rem' }}>{tr('Stylist reviews')}</h2>
    </section>
  );
}
