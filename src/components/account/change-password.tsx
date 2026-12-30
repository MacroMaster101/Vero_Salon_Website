'use client';
import { useActionState, useEffect, useState, useTransition } from 'react';
import { changePassword } from '@/app/account/security-actions';
import { requestPasswordReset } from '@/app/auth/forgot';
import { PasswordInput } from '@/components/auth/password-input';
import { checkPassword } from '@/lib/auth/password';
import { t } from '@/lib/i18n/translations';

/** Change the password of whoever is signed in, or give a Google account its first one. */
export function ChangePassword({ hasPassword, email, onDone, locale }: { hasPassword: boolean; email: string | null; onDone: () => void; locale: string }) {
  const [state, action, saving] = useActionState(changePassword, undefined);
  const [current, setCurrent] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mailed, setMailed] = useState(false);
  const [mailing, start] = useTransition();
  const check = checkPassword(pw);
  const matches = pw === confirm;
  const done = state && 'ok' in state;
  useEffect(() => { if (done) onDone(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps -- once, when it is saved

  const forgot = () => start(async () => {
    const fd = new FormData();
    fd.set('email', email ?? '');
    const res = await requestPasswordReset(undefined, fd).catch(() => undefined);
    setMailed(!!res && 'ok' in res);
  });

  return (
    <form action={action} className="vacc-pw">
      <input type="text" name="username" autoComplete="username" value={email ?? ''} readOnly hidden />
      {hasPassword && (
        <div className="vacc-field">
          <label htmlFor="acc-now">{t('Current password', locale)}</label>
          <PasswordInput id="acc-now" name="current" autoComplete="current-password" value={current} onChange={setCurrent} required />
          {mailed ? <small role="status">{t('We sent a reset link to your email.', locale)}</small>
            : <button type="button" className="vacc-link" disabled={mailing} onClick={forgot}>{t('Forgot it? Email me a link', locale)}</button>}
        </div>
      )}
      <div className="vacc-two">
        <div className="vacc-field">
          <label htmlFor="acc-new">{t('New password', locale)}</label>
          <PasswordInput id="acc-new" name="password" autoComplete="new-password" value={pw} onChange={setPw} required />
        </div>
        <div className="vacc-field">
          <label htmlFor="acc-again">{t('Confirm new password', locale)}</label>
          <PasswordInput id="acc-again" name="confirm" autoComplete="new-password" value={confirm} onChange={setConfirm} required />
        </div>
      </div>
      <ul className="reqs">
        {check.results.map((r) => <li key={r.id} className={r.met ? 'met' : ''}><span className="dot">{r.met ? '✓' : ''}</span> {t(r.label, locale)}</li>)}
      </ul>
      {confirm !== '' && !matches && <p className="vacc__note is-bad">{t("Passwords don't match", locale)}</p>}
      {state && 'error' in state && <p className="vacc__note is-bad" role="alert">{t(state.error, locale)}</p>}
      <button className="vacc-btn vacc-btn--main" type="submit" disabled={saving || !check.passed || !matches || (hasPassword && !current)}>
        {t(saving ? 'Saving…' : hasPassword ? 'Update password' : 'Set password', locale)}
      </button>
    </form>
  );
}
