'use client';
import { createContext, useContext, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { LogoIcon } from '@/components/ui/logo-icon';
import { t } from '@/lib/i18n/translations';
import type { AccountForm } from '@/lib/auth/sign-in-path';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';

/** What the forms can do with the pop-up they are in (auth-popup.tsx). */
export const AuthFrame = createContext<{
  /** to another of the forms */
  go: (form: AccountForm) => void;
  close: () => void;
  /** a customer stays on this page once signed in; otherwise they were on their way to `next` */
  stay: boolean;
  /** opened over a half-made booking */
  booking: boolean;
  /** signed up: what they typed, to use right away */
  sent: (details: { name: string; phone: string; email: string }) => void;
}>({ go: () => {}, close: () => {}, stay: true, booking: false, sent: () => {} });

/** The salon by day and in the evening (light / dark mode), for desktop and phone. Lazy, so the hidden ones never download. */
function Photos({ signup = false }: { signup?: boolean }) {
  const photo = (src: string, className: string) => <Image key={src} src={`/images/auth/${src}.webp`} alt="" fill sizes="(max-width: 899px) 110vw, max(800px, 62vw)" quality={90} loading="lazy" className={className} />;
  return (
    <div className="vauth__photo" aria-hidden="true">
      {signup
        ? [photo('signup-day-2', 'is-wide is-day'), photo('signup-night-2', 'is-wide is-night'), photo('signup-m-day', 'is-phone is-day'), photo('signup-m-night', 'is-phone is-night')]
        : [photo('login-day', 'is-wide is-day'), photo('login-night', 'is-wide is-night'), photo('login-m-day', 'is-phone is-day'), photo('login-m-night', 'is-phone is-night')]}
    </div>
  );
}

/** A form in the pop-up, beside its photo: on the left for sign in, on the right for sign up. `other`: the link under it to another form. */
export function AuthPanel({ signup = false, other, locale, children }: { signup?: boolean; other?: { ask: string; label: string; form: AccountForm }; locale: string; children: ReactNode }) {
  const { go } = useContext(AuthFrame);
  return (
    <div className={`vauth-pop__two${signup ? ' is-signup' : ''}`}>
      <div className="vauth-pop__side" aria-hidden="true">
        <Photos signup={signup} />
        <p>{t(signup ? 'Nice to meet you' : 'Your chair is waiting', locale)}</p>
      </div>
      <div className="vauth__fields">
        {children}
        {other && <p className="vauth__swap">{t(other.ask, locale)}{' '}<button type="button" onClick={() => go(other.form)}>{t(other.label, locale)}</button></p>}
      </div>
    </div>
  );
}

/** The frame of the one account page left, "choose a new password", where the email link lands: the salon photo beside the
 *  form (desktop) or above it (phones). Styles: auth.css. */
export function AuthShell({ back, children, locale = 'en' }: { back: { href: string; label: string }; children: ReactNode; locale?: string }) {
  return (
    <div className="vauth vauth--signin">
      <header className="vauth__top">
        <Link href={back.href} className="vauth__back">
          <Icon name="arrowLeft" className="ic" /> <span className="vauth__back-label">{back.label}</span>
        </Link>
        <div className="vauth__prefs">
          <LangToggle currentLocale={locale} className="vauth__lang" />
          <ThemeToggle />
        </div>
      </header>

      <aside className="vauth__panel">
        <Photos />
        <div className="vauth__caption">
          {/* lang="en": the brand name keeps the Latin display font in Sinhala mode */}
          <Link className="vauth__brand" href="/" lang="en"><span className="vauth__logo" aria-hidden="true"><LogoIcon /></span>Vero Salon</Link>
          <p className="vauth__line">{t('Your chair is waiting', locale)}</p>
          <p className="vauth__hours">
            <span className="vauth__dot" />
            <span>{t('Open daily 10 AM – midnight', locale)}</span>
          </p>
        </div>
      </aside>

      {/* the page already wraps this shell in <main> */}
      <div className="vauth__body">
        <div className="vauth__form"><div className="vauth__fields">{children}</div></div>
      </div>
    </div>
  );
}
