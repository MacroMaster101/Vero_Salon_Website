'use client';
import { useActionState, useContext, useEffect, useState } from 'react';
import { signInWithGoogle, signInWithPassword } from '@/app/auth/sign-in';
import { AuthFrame, AuthPanel } from '@/components/auth/auth-shell';
import { EmailField } from '@/components/auth/contact-fields';
import { FormError } from '@/components/auth/form-error';
import { GoogleMark } from '@/components/auth/google-mark';
import { PasswordInput } from '@/components/auth/password-input';
import { SubmitButton } from '@/components/auth/submit-button';
import { t } from '@/lib/i18n/translations';

export function LoginForm({ next, notice, team = false, locale }: { next: string; notice?: string | null; /** customers can't sign in now, so only the salon's own people are here */ team?: boolean; locale: string }) {
  const [state, action] = useActionState(signInWithPassword, undefined);
  const [email, setEmail] = useState(''); // kept when a try fails
  const { go, close, stay } = useContext(AuthFrame);
  useEffect(() => { if (state?.ok) close(); }, [state, close]);

  return (
    <AuthPanel other={team ? undefined : { ask: 'Don’t have an account?', label: 'Create account', form: 'signup' }} locale={locale}>
        <h1 className="h-section auth__title">{team ? t('Team sign in', locale) : <>{t('Welcome', locale)} <em>{t('back', locale)}</em></>}</h1>
        <p className="auth__lead">{t(team ? 'For people who work at Vero Salon.' : 'Sign in to see and manage your bookings.', locale)}</p>

        {notice && <FormError>{t(notice, locale)}</FormError>}

        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={next} />
          <SubmitButton className="btn btn--google btn--lg" pendingLabel={t('Opening Google…', locale)}><GoogleMark /> {t('Continue with Google', locale)}</SubmitButton>
        </form>

        <div className="divider">{t('or sign in with email', locale)}</div>

        <form action={action}>
          <input type="hidden" name="next" value={next} />
          {stay && <input type="hidden" name="stay" value="1" />}
          <EmailField id="login-email" value={email} onChange={setEmail} locale={locale} />
          <div className="field vauth__pass">
            <label htmlFor="login-password">{t('Password', locale)}</label>
            <PasswordInput id="login-password" name="password" placeholder={t('Your password', locale)} autoComplete="current-password" required />
            <button type="button" className="vauth__forgot" onClick={() => go('forgot')}>{t('Forgot password?', locale)}</button>
          </div>
          {state?.error && <FormError>{t(state.error, locale)}</FormError>}
          <SubmitButton className="btn btn--primary btn--lg" pendingLabel={t('Signing in…', locale)}>{t('Sign in', locale)}</SubmitButton>
        </form>
    </AuthPanel>
  );
}
