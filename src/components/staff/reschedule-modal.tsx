'use client';
import { useEffect, useState, useTransition } from 'react';
import { Modal } from '@/components/ui/modal';
import { useT } from '@/lib/i18n/locale-context';
import { staffRescheduleOptions, staffRescheduleBooking } from '@/app/staff/staff-actions';
import { colomboDayKey, type StaffBooking } from '@/lib/staff/view';

// '21:30' → '9:30 PM', as everywhere else
const clock = (hhmm: string) => {
  const [h, m] = hhmm.split(':');
  return `${Number(h) % 12 || 12}:${m} ${Number(h) % 24 < 12 ? 'AM' : 'PM'}`;
};

// Pick a new date + open slot for a confirmed booking. Slots come from the
// same availability engine as customer booking (hours, holidays, conflicts).
export function RescheduleModal({
  open, booking, onClose, onDone,
}: {
  open: boolean;
  booking: StaffBooking;
  onClose: () => void;
  onDone: (startsAt: string, endsAt: string) => void;
}) {
  const tr = useT();
  const [date, setDate] = useState(colomboDayKey());
  const [slots, setSlots] = useState<string[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSlots(null); setPicked(null); setError(null);
    let stale = false;
    (async () => {
      const res = await staffRescheduleOptions(booking.id, date);
      if (stale) return;
      if ('error' in res) { setError(res.error); setSlots([]); }
      else setSlots(res.slots);
    })();
    return () => { stale = true; };
  }, [open, date, booking.id]);

  function confirm() {
    if (!picked) return;
    setError(null);
    start(async () => {
      const res = await staffRescheduleBooking(booking.id, date, picked);
      if ('error' in res) { setError(res.error); return; }
      onDone(res.startsAt, res.endsAt);
      onClose();
    });
  }

  return (
    <Modal open={open} onClose={onClose} title={`${tr('Move visit')}: ${booking.customer_name}`}>
      <label className="pm__field">
        <span>{tr('New date')}</span>
        <input type="date" value={date} min={colomboDayKey()} onChange={(e) => setDate(e.target.value)} />
      </label>

      <div className="sd-slots" aria-live="polite">
        {slots === null && <p className="pm__hint">{tr('Loading times…')}</p>}
        {slots?.length === 0 && !error && <p className="pm__hint">{tr('No open times that day. Pick another date.')}</p>}
        {slots?.map((s) => (
          <button
            key={s}
            type="button"
            className={`sd-slot${picked === s ? ' is-picked' : ''}`}
            onClick={() => setPicked(s)}
          >
            {clock(s)}
          </button>
        ))}
      </div>

      {error && <p className="astatus astatus--err">{tr(error)}</p>}

      <div className="pm__foot" style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn--ghost" onClick={onClose} disabled={pending}>{tr('Cancel')}</button>
        <button type="button" className="btn btn--primary" onClick={confirm} disabled={pending || !picked}>
          {pending ? tr('Saving…') : picked ? `${tr('Move to')} ${clock(picked)}` : tr('Pick a time')}
        </button>
      </div>
    </Modal>
  );
}
