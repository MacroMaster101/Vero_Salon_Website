'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { signInWithGoogle, signInWithPassword } from './actions';
import { AuthShell } from '@/components/auth/auth-shell';
import { EmailField } from '@/components/auth/contact-fields';
import { FormError } from '@/components/auth/form-error';
import { GoogleMark } from '@/components/auth/google-mark';
import { PasswordInput } from '@/components/auth/password-input';
import { SubmitButton } from '@/components/auth/submit-button';
import { t } from '@/lib/i18n/translations';

export function LoginForm({ next, oauthError, locale = 'en' }: { next: string; oauthError?: string | null; locale?: string }) {
  const [state, action] = useActionState(signInWithPassword, undefined);
  const [email, setEmail] = useState(''); // kept when a try fails

  return (
    <AuthShell tabs next={next} back={{ href: '/', label: t('Back to home', locale) }} locale={locale}>
        <h1 className="h-section auth__title">{t('Welcome', locale)} <em>{t('back', locale)}</em></h1>
        <p className="auth__lead">{t('Sign in to see and manage your bookings.', locale)}</p>

        {oauthError && <FormError>{t(oauthError, locale)}</FormError>}

        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={next} />
          <SubmitButton className="btn btn--google btn--lg" pendingLabel={t('Opening Google…', locale)}><GoogleMark /> {t('Continue with Google', locale)}</SubmitButton>
        </form>

        <div className="divider">{t('or sign in with email', locale)}</div>

        <form action={action}>
          <input type="hidden" name="next" value={next} />
          <EmailField id="login-email" value={email} onChange={setEmail} locale={locale} />
          <div className="field">
            <label htmlFor="login-password">{t('Password', locale)}</label>
            <PasswordInput id="login-password" name="password" placeholder={t('Your password', locale)} autoComplete="current-password" required />
          </div>
          <Link className="vauth__forgot" href="/forgot-password">{t('Forgot password?', locale)}</Link>
          {state?.error && <FormError>{t(state.error, locale)}</FormError>}
          <SubmitButton className="btn btn--primary btn--lg" pendingLabel={t('Signing in…', locale)}>{t('Sign in', locale)}</SubmitButton>
        </form>
    </AuthShell>
  );
}
