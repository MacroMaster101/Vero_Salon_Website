'use client';
import { useActionState, useState } from 'react';
import { deleteMyAccount } from './actions';
import { PasswordInput } from '@/components/auth/password-input';
import { isDeleteConfirmed } from '@/lib/account/guards';
import { t } from '@/lib/i18n/translations';

export function DeleteAccount({ hasPassword, locale = 'en' }: { hasPassword: boolean; locale?: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [current, setCurrent] = useState('');
  const [state, action, busy] = useActionState(deleteMyAccount, undefined);
  return (
    <>
      <p className="vacc-set__text">{t('Your coming visits are cancelled, and your name, phone, email and picture are removed. The salon keeps your past visits without your name. This cannot be undone.', locale)}</p>
      {!open ? <button type="button" className="vacc-btn vacc-btn--bad" onClick={() => setOpen(true)}>{t('Delete my account & data', locale)}</button> : (
        <form action={action} className="vacc-del">
          <div className="vacc-field">
            <label htmlFor="confirm">{t('Type DELETE to confirm', locale)}</label>
            <input id="confirm" name="confirm" autoComplete="off" autoCapitalize="characters" required value={typed} onChange={(e) => setTyped(e.target.value)} />
          </div>
          {hasPassword && (
            <div className="vacc-field">
              <label htmlFor="acc-del-pw">{t('Current password', locale)}</label>
              <PasswordInput id="acc-del-pw" name="current" autoComplete="current-password" value={current} onChange={setCurrent} required />
            </div>
          )}
          {state?.error && <p className="vacc__note is-bad" role="alert">{t(state.error, locale)}</p>}
          <div className="vacc-acts">
            <button type="submit" className="vacc-btn vacc-btn--main" disabled={busy || !isDeleteConfirmed(typed) || (hasPassword && !current)}>{t('Permanently delete', locale)}</button>
            <button type="button" className="vacc-btn" onClick={() => { setOpen(false); setTyped(''); setCurrent(''); }}>{t('Keep my account', locale)}</button>
          </div>
        </form>
      )}
    </>
  );
}
