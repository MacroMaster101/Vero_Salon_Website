'use client';
import { useActionState, useContext, useEffect, useState } from 'react';
import { signInWithGoogle } from '@/app/auth/sign-in';
import { signUpWithPassword } from '@/app/auth/sign-up';
import { checkPassword } from '@/lib/auth/password';
import { AuthFrame, AuthPanel } from '@/components/auth/auth-shell';
import { EmailField, PhoneField } from '@/components/auth/contact-fields';
import { FormError } from '@/components/auth/form-error';
import { LegalPopup } from '@/components/auth/legal-popup';
import { PRIVACY, TERMS, type LegalText } from '@/components/site/legal-text';
import { GoogleMark } from '@/components/auth/google-mark';
import { PasswordInput } from '@/components/auth/password-input';
import { SubmitButton } from '@/components/auth/submit-button';
import { t } from '@/lib/i18n/translations';

/* "I agree to the {terms} and {privacy}." with both names as links. They open over the
   form, so what they typed stays; ctrl+click still opens the page in a new tab. */
function Consent({ text, locale, onRead }: { text: string; locale: string; onRead: (text: LegalText) => void }) {
  const link = (which: LegalText) => (
    <a key={which.href} href={which.href} target="_blank" rel="noopener" onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onRead(which);
    }}>{t(which.title, locale)}</a>
  );
  return <>{t(text, locale).split(/(\{terms\}|\{privacy\})/).map((part) => (part === '{terms}' ? link(TERMS) : part === '{privacy}' ? link(PRIVACY) : part))}</>;
}

export function SignupForm({ next, prefillEmail = '', notice, locale }: { next: string; prefillEmail?: string; notice?: string | null; locale: string }) {
  const [state, action] = useActionState(signUpWithPassword, undefined);
  const [name, setName] = useState('');
  const [pw, setPw] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(prefillEmail);
  const [tried, setTried] = useState(false);
  const [agree, setAgree] = useState(false);
  const [reading, setReading] = useState<LegalText | null>(null);
  const popup = useContext(AuthFrame);
  const done = !!state && 'ok' in state;
  useEffect(() => { if (done) popup.sent({ name, phone, email }); // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it went through
  }, [done]);

  const check = checkPassword(pw);
  const barColor = check.score <= 2 ? 'var(--error)' : check.score <= 4 ? 'var(--accent)' : 'var(--success)';

  if (state && 'ok' in state) {
    return (
      <AuthPanel signup locale={locale}>
          <h1 className="h-section auth__title">{t('Confirm your', locale)} <em>{t('account', locale)}</em></h1>
          <p className="auth__lead">{t('We sent a confirmation link to', locale)} <b>{state.email}</b>. {t('Click it to activate your account, then sign in.', locale)}</p>
          {popup.booking && <p className="auth__lead">{t('Your details are filled in, so you can finish this booking now and confirm later.', locale)}</p>}
          <button type="button" className="btn btn--primary btn--lg" onClick={popup.close}>{t(popup.booking ? 'Back to my booking' : 'Close', locale)}</button>
      </AuthPanel>
    );
  }

  return (
    <AuthPanel signup other={{ ask: 'Already have an account?', label: 'Sign in', form: 'login' }} locale={locale}>
        <h1 className="h-section auth__title">{t('Join', locale)} <em>Vero</em></h1>
        <p className="auth__lead">{t('Book faster and keep every visit in one place.', locale)}</p>
        {notice && <FormError>{t(notice, locale)}</FormError>}

        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={next} />
          <SubmitButton className="btn btn--google btn--lg" pendingLabel={t('Opening Google…', locale)}><GoogleMark /> {t('Continue with Google', locale)}</SubmitButton>
          <p className="auth__consent"><Consent text="By continuing with Google, you agree to the {terms} and {privacy}." locale={locale} onRead={setReading} /></p>
        </form>

        <div className="divider">{t('or with email', locale)}</div>

        {/* React resets a form after its action, which would untick "I agree" on an error */}
        <form action={action} onReset={(e) => e.preventDefault()} onSubmit={(e) => { if (!check.passed) { e.preventDefault(); setTried(true); } }}>
          <input type="hidden" name="next" value={next} />
          <div className="vauth__pair">
            <div className="field"><label htmlFor="su-name">{t('Full name', locale)}</label><input id="su-name" name="full_name" placeholder="Nimal Perera" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></div>
            <PhoneField id="su-phone" value={phone} onChange={setPhone} locale={locale} />
          </div>
          <EmailField id="su-email" value={email} onChange={setEmail} locale={locale} />
          <div className="field">
            <label htmlFor="su-pw">{t('Password', locale)}</label>
            <PasswordInput id="su-pw" name="password" placeholder={t('8+ characters', locale)} autoComplete="new-password" required value={pw} onChange={(v) => { setPw(v); setTried(false); }} />
            <div className={`pwmeta${pw ? ' show' : ''}`}>
              <div>
                <div className="meter"><i style={{ width: `${(check.score / 5) * 100}%`, background: barColor }} /></div>
                <ul className={`reqs${tried ? ' is-weak' : ''}`}>
                  {check.results.map((r) => (
                    <li key={r.id} className={r.met ? 'met' : ''}><span className="dot">{r.met ? '✓' : ''}</span> {t(r.label, locale)}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <label className="auth__agree" htmlFor="su-agree">
            <input id="su-agree" name="agree" type="checkbox" required checked={agree} onChange={e => setAgree(e.target.checked)} />
            <span><Consent text="I agree to the {terms} and {privacy}." locale={locale} onRead={setReading} /></span>
          </label>

          {tried && <p className="sr-only" role="alert">{t('Your password still needs the items without a tick above.', locale)}</p>}
          {state?.error && <FormError>{t(state.error, locale)}</FormError>}
          <SubmitButton className="btn btn--primary btn--lg" pendingLabel={t('Creating account…', locale)}>{t('Create account', locale)}</SubmitButton>
        </form>
        {reading && <LegalPopup text={reading} locale={locale} onClose={() => setReading(null)} />}
    </AuthPanel>
  );
}
