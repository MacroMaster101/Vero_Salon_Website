'use client';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { t } from './translations';

const LocaleCtx = createContext<string>('en');

/** The language also stays in the browser, for global-error.tsx: that screen can't read the cookie. */
export function keepLocale(locale: string) { try { localStorage.setItem('vero-locale', locale); } catch { /* storage is blocked */ } }
export function keptLocale(): string { try { return localStorage.getItem('vero-locale') === 'si' ? 'si' : 'en'; } catch { return 'en'; } }

export function LocaleProvider({ locale, children }: { locale: string; children: ReactNode }) {
  useEffect(() => keepLocale(locale), [locale]);
  return <LocaleCtx.Provider value={locale}>{children}</LocaleCtx.Provider>;
}

/** Read the current locale from context. Falls back to 'en'. */
export function useLocale(): string {
  return useContext(LocaleCtx);
}

/** Translate helper for client components: `const tr = useT(); tr('Save')`. */
export function useT(): (key: string) => string {
  const locale = useContext(LocaleCtx);
  return (key: string) => t(key, locale);
}
