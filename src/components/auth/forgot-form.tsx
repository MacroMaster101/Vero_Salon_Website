'use client';
import { useActionState, useContext, useState } from 'react';
import { requestPasswordReset } from '@/app/auth/forgot';
import { AuthFrame, AuthPanel } from './auth-shell';
import { EmailField } from './contact-fields';
import { FormError } from './form-error';
import { SubmitButton } from './submit-button';
import { t } from '@/lib/i18n/translations';

export function ForgotForm({ notice, locale }: { notice?: string | null; locale: string }) {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  const [email, setEmail] = useState('');
  const { close } = useContext(AuthFrame);

  if (state && 'ok' in state) {
    return (
      <AuthPanel locale={locale}>
        <h1 className="h-section auth__title">{t('Reset link', locale)} <em>{t('sent', locale)}</em></h1>
        <p className="auth__lead" role="status">{t('If an account exists for', locale)} <b>{state.email}</b>, {t("we've emailed a reset link. Check spam if it doesn't arrive.", locale)}</p>
        <button type="button" className="btn btn--primary btn--lg" onClick={close}>{t('Close', locale)}</button>
      </AuthPanel>
    );
  }
  return (
    <AuthPanel other={{ ask: 'Remembered it?', label: 'Sign in', form: 'login' }} locale={locale}>
      <h1 className="h-section auth__title">{t('Forgot your', locale)} <em>{t('password?', locale)}</em></h1>
      <p className="auth__lead">{t("It happens. We'll email you a link to set a new one.", locale)}</p>
      {notice && <FormError>{t(notice, locale)}</FormError>}
      <form action={action}>
        <EmailField id="fp-email" value={email} onChange={setEmail} locale={locale} />
        {state?.error && <FormError>{t(state.error, locale)}</FormError>}
        <SubmitButton className="btn btn--primary btn--lg" pendingLabel={t('Sending…', locale)}>{t('Email me a reset link', locale)}</SubmitButton>
      </form>
    </AuthPanel>
  );
}
