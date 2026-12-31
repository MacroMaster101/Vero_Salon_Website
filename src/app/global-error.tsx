'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { ErrorScene } from '@/components/site/error-scene';
import { keptLocale } from '@/lib/i18n/locale-context';

const never = () => () => {};

// Last-resort boundary: replaces the root layout, so it renders its own
// <html>/<body> and can't rely on the site's CSS, fonts or cookies. Theme and
// language are the ones this browser remembers. Trying again loads the page afresh:
// Next's own `retry` brings the site back without its theme, which is set as a page loads.
export default function GlobalError() {
  const locale = useSyncExternalStore(never, keptLocale, () => 'en');
  useEffect(() => {
    let theme: string | null = null;
    try { theme = localStorage.getItem('vero-theme'); } catch { /* storage is blocked */ }
    document.documentElement.dataset.theme = theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }, []);
  return (
    <html lang={locale} suppressHydrationWarning>
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif' }}>
        <title>Something went wrong | Vero Salon</title>
        <ErrorScene broken="site" locale={locale} retry={() => window.location.reload()} />
      </body>
    </html>
  );
}
