'use client';
import { useState, useTransition } from 'react';
import { StarRow } from '@/components/reviews/star-row';
import { deleteReview } from './actions';
import { Icon } from '@/components/ui/icon';
import { useLocale, useT } from '@/lib/i18n/locale-context';
import { dateText } from '@/lib/visit-time';
import { AdminEmpty } from '@/components/admin/admin-title';
import { useConfirm } from '@/components/ui/confirm-dialog';

export type AdminReview = {
  id: string;
  stylistName: string;
  customer_name: string;
  rating: number;
  comment: string;
  created_at: string;
};


export function ReviewsList({ reviews }: { reviews: AdminReview[] }) {
  const tr = useT();
  const locale = useLocale();
  const [items, setItems] = useState<AdminReview[]>(reviews);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const [ask, dialog] = useConfirm();

  async function remove(r: AdminReview) {
    if (!(await ask({ message: `${r.customer_name} → ${r.stylistName}: ${tr('Delete this review? The stylist’s rating is recomputed.')}`, confirmLabel: 'Delete' }))) return;
    setError(null);
    start(async () => {
      const res = await deleteReview(r.id);
      if ('ok' in res) setItems((list) => list.filter((x) => x.id !== r.id));
      else setError(tr(res.error));
    });
  }

  if (items.length === 0) return <AdminEmpty icon="star" title="No reviews yet.">{tr('Customer reviews appear here after their visit.')}</AdminEmpty>;

  return (
    <div>
      {dialog}
      {error && <p className="step__hint" style={{ color: 'var(--error)' }}>{error}</p>}
      <ul className="review-list review-list--desk">
        {items.map((r) => (
          <li key={r.id} className="review">
            <div className="review__head">
              <b className="review__name">{r.customer_name} · <span style={{ color: 'var(--accent-text)' }}>{r.stylistName}</span></b>
              <StarRow rating={r.rating} />
            </div>
            {!!r.comment && <p className="review__comment">{r.comment}</p>}
            <div className="review__foot">
              <span className="review__date">{dateText(r.created_at, locale, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <button type="button" className="afm-icon afm-icon--danger" disabled={busy} onClick={() => remove(r)} aria-label={tr('Delete')} title={tr('Delete')}><Icon name="trash" size={15} /></button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
