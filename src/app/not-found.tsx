import Link from 'next/link';
import type { Metadata } from 'next';
import { getLocale } from '@/app/locale-action';
import { t } from '@/lib/i18n/translations';
import { PublicSiteShell } from '@/components/site/public-site-shell';
import { BookButton } from '@/components/site/book-button';
import { SupportLine } from '@/components/site/support-line';
import { Icon } from '@/components/ui/icon';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

/* One full-screen scene under the floating header: a giant "404" that a pair
   of scissors snips in half, then the way home. The header already lists
   every page, so the scene doesn't repeat those links. The footer is hidden here
   (not-found.css) so it reads as a single screen. */
export default async function NotFound() {
  const locale = await getLocale();
  return (
    <PublicSiteShell>
      <section className="nf" aria-labelledby="nf-title">
        <div className="nf__grid" aria-hidden="true" />
        <div className="nf__glow" aria-hidden="true" />
        <div className="nf__code" aria-hidden="true">
          <span className="nf__half nf__half--top">404</span>
          <span className="nf__half nf__half--bottom">404</span>
          <span className="nf__cut">
            <span className="nf__scissors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" />
                <path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
              </svg>
            </span>
          </span>
        </div>
        <div className="nf__copy">
          <p className="nf__eyebrow">404 · {t('Page not found', locale)}</p>
          <h1 id="nf-title" className="nf__title">{t('Snip! This page got cut.', locale)}</h1>
          <p className="nf__hint">{t('The link may be old, or the page has moved. Let’s get you back in the chair.', locale)}</p>
          <div className="nf__actions">
            <Link className="home-btn home-btn--primary" href="/"><Icon name="arrowLeft" className="ic" />{t('Back to home', locale)}</Link>
            <BookButton variant="ghost">{t('Book a visit', locale)}</BookButton>
          </div>
          <SupportLine locale={locale} />
        </div>
      </section>
    </PublicSiteShell>
  );
}
