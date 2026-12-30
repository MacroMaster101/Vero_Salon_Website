'use client';
import { Modal } from '@/components/ui/modal';
import { useT } from '@/lib/i18n/locale-context';

// In-app replacement for window.confirm: shows who/when before a destructive
// staff action (cancel, no-show).
export function ConfirmSheet({
  open, title, body, confirmLabel, danger = false, busy = false, onConfirm, onClose,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const tr = useT();
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="pm__hint" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{body}</p>
      <div className="pm__foot" style={{ display: 'flex', gap: '0.625rem', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>{tr('Keep booking')}</button>
        <button
          type="button"
          className="btn btn--primary"
          style={danger ? { background: 'var(--error)', borderColor: 'var(--error)' } : undefined}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? tr('Working…') : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
