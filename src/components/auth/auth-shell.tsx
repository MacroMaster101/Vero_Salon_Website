'use client';
import { ViewTransition, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { LogoIcon } from '@/components/ui/logo-icon';
import { t } from '@/lib/i18n/translations';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';

/** A part that glides to its new place when the tabs switch (and only then). */
const SHARE = { 'auth-next': 'auth-next', 'auth-prev': 'auth-prev', default: 'none' };
function Glide({ part, children }: { part: string; children: ReactNode }) {
  return <ViewTransition name={`auth-${part}`} share={SHARE} default="none">{children}</ViewTransition>;
}

// Shared frame for the account pages: a salon photo with the form on a card
// (desktop) or a sheet under the photo (phones). `variant` picks the photo;
// `tabs` adds the Sign in / New here switch and carries `next` across it.
// Styles: auth.css.
export function AuthShell({
  back,
  children,
  locale = 'en',
  variant = 'signin',
  tabs = false,
  next = '',
}: {
  back?: { href: string; label: string };
  children: ReactNode;
  locale?: string;
  variant?: 'signin' | 'signup';
  tabs?: boolean;
  next?: string;
}) {
  const query = next ? `?next=${encodeURIComponent(next)}` : '';
  // Photos come by day and in the evening (light / dark mode), for desktop and phone. Lazy, so the hidden ones never download.
  const photo = (src: string, className: string) => <Image key={src} src={src} alt="" fill sizes="100vw" quality={85} loading="lazy" className={className} />;
  const photos = (of: 'signin' | 'signup', extra = '') => (of === 'signup'
    ? [photo('/images/auth/signup-day-2.webp', `is-wide is-day${extra}`), photo('/images/auth/signup-night-2.webp', `is-wide is-night${extra}`), photo('/images/visit/interior.webp', `is-phone${extra}`)]
    : [photo('/images/auth/login-day.webp', `is-wide is-day${extra}`), photo('/images/auth/login-night.webp', `is-wide is-night${extra}`),
      photo('/images/auth/login-m-day.webp', `is-phone is-day${extra}`), photo('/images/auth/login-m-night.webp', `is-phone is-night${extra}`)]);
  const tab = (of: 'signin' | 'signup', href: string, label: string, type: string) => (
    <Link href={`${href}${query}`} aria-current={variant === of ? 'page' : undefined} prefetch={variant !== of}
      transitionTypes={[type]} onNavigate={() => document.documentElement.setAttribute('data-auth-switched', '')}>
      {variant === of && <Glide part="pill"><span className="vauth__pill" /></Glide>}
      <Glide part={`label-${of}`}><span className="vauth__tab">{t(label, locale)}</span></Glide>
    </Link>
  );
  return (
    <div className={`vauth vauth--${variant}`}>
      <Glide part="card"><div className="vauth__card" aria-hidden="true" /></Glide>
      <Glide part="top"><header className="vauth__top">
        {back ? (
          <Link href={back.href} className="vauth__back">
            <Icon name="arrowLeft" className="ic" /> <span className="vauth__back-label">{back.label}</span>
          </Link>
        ) : <span />}
        <div className="vauth__prefs">
          <LangToggle currentLocale={locale} className="vauth__lang" />
          <ThemeToggle />
        </div>
      </header></Glide>

      <Glide part="photo"><aside className="vauth__panel">
        <div className="vauth__photo" aria-hidden="true">
          {/* the other tab's photo waits unseen, so switching never shows an empty frame */}
          {tabs && photos(variant === 'signup' ? 'signin' : 'signup', ' is-waiting')}
          {photos(variant)}
        </div>
        <div className="vauth__caption">
          {/* lang="en": the brand name keeps the Latin display font in Sinhala mode */}
          <Glide part="brand"><Link className="vauth__brand" href="/" lang="en"><span className="vauth__logo" aria-hidden="true"><LogoIcon /></span>Vero Salon</Link></Glide>
          <Glide part="line"><p className="vauth__line">{t(variant === 'signup' ? 'Nice to meet you' : 'Your chair is waiting', locale)}</p></Glide>
          <Glide part="hours"><p className="vauth__hours">
            <span className="vauth__dot" />
            <span>{t('Open daily 10 AM – midnight', locale)}</span>
          </p></Glide>
        </div>
      </aside></Glide>

      {/* each auth page already wraps this shell in <main> */}
      <Glide part="sheet"><div className="vauth__body">
        <div className="vauth__form">
          {tabs && (
            <Glide part="tabs"><nav className="vauth__tabs" aria-label={t('Your account', locale)}>
              {tab('signin', '/login', 'Sign in', 'auth-prev')}
              {tab('signup', '/signup', 'New here', 'auth-next')}
            </nav></Glide>
          )}
          <Glide part="form"><div className="vauth__fields">{children}</div></Glide>
        </div>
      </div></Glide>
    </div>
  );
}
