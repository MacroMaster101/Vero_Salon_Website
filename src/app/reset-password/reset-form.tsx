'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { updatePassword } from './actions';
import { checkPassword } from '@/lib/auth/password';
import { AuthShell } from '@/components/auth/auth-shell';
import { PasswordInput } from '@/components/auth/password-input';
import { FormError } from '@/components/auth/form-error';
import { SubmitButton } from '@/components/auth/submit-button';
import { t } from '@/lib/i18n/translations';

/** `joining`: staff who were just invited; `staff` go on to their card. */
export function ResetForm({ email, locale = 'en', staff = false, joining = false }: { email: string; locale?: string; staff?: boolean; joining?: boolean }) {
  const [first] = useState(joining); // still so once it is saved
  const [state, action] = useActionState(updatePassword, undefined);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');

  const check = checkPassword(pw);
  const barColor = check.score <= 2 ? 'var(--error)' : check.score <= 4 ? 'var(--accent)' : 'var(--success)';
  const matches = confirm.length > 0 && pw === confirm;

  if (state && 'ok' in state) {
    return (
      <AuthShell back={{ href: '/', label: t('Back to home', locale) }} locale={locale}>
          <h1 className="h-section auth__title">{first ? t('Password saved', locale) : <>{t('Password', locale)} <em>{t('updated', locale)}</em></>}</h1>
          <p className="auth__lead">{t("You're signed in and your new password is active.", locale)}</p>
          {staff
            ? <Link className="btn btn--primary btn--lg vjoin__go" href="/staff/card">{t(first ? 'Make your card' : 'Go to my card', locale)}</Link>
            : <Link className="btn btn--primary btn--lg vjoin__go" href="/">{t('Back to home', locale)}</Link>}
      </AuthShell>
    );
  }

  return (
    <AuthShell back={{ href: '/', label: t('Back to home', locale) }} locale={locale}>
        <h1 className="h-section auth__title">{first ? t('Choose a password', locale) : <>{t('Choose a new', locale)} <em>{t('password', locale)}</em></>}</h1>
        {email && <p className="auth__lead">{t('for', locale)} <b>{email}</b></p>}

        <form action={action}>
          <div className="field">
            <label htmlFor="rp-pw">{t('New password', locale)}</label>
            <PasswordInput id="rp-pw" name="password" required value={pw} onChange={setPw} autoComplete="new-password" />
            <div className={`pwmeta${pw ? ' show' : ''}`}>
              <div>
                <div className="meter"><i style={{ width: `${(check.score / 5) * 100}%`, background: barColor }} /></div>
                <ul className="reqs">
                  {check.results.map((r) => (
                    <li key={r.id} className={r.met ? 'met' : ''}><span className="dot">{r.met ? '✓' : ''}</span> {t(r.label, locale)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="rp-cf">{t('Confirm password', locale)}</label>
            <PasswordInput id="rp-cf" name="confirm" required value={confirm} onChange={setConfirm} autoComplete="new-password" />
            {confirm.length > 0 && (
              <p className={`match ${matches ? 'ok' : 'bad'}`}>{matches ? `✓ ${t('Passwords match', locale)}` : `✗ ${t("Passwords don't match", locale)}`}</p>
            )}
          </div>

          {state?.error && <FormError>{t(state.error, locale)}</FormError>}
          <SubmitButton className="btn btn--primary btn--lg" disabled={!check.passed || !matches} pendingLabel={t('Saving…', locale)}>{t('Set new password', locale)}</SubmitButton>
        </form>
    </AuthShell>
  );
}
