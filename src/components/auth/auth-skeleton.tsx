'use client';
import { AuthShell } from '@/components/auth/auth-shell';
import { useLocale } from '@/lib/i18n/locale-context';
import { t } from '@/lib/i18n/translations';

/** Loading state of the "choose a new password" page: the real shell (photo, top bar) with
    shimmering blocks in the exact shape of the form, so nothing jumps when the page arrives. */
export function AuthSkeleton() {
  const locale = useLocale();
  return (
    <AuthShell back={{ href: '/', label: t('Back to home', locale) }} locale={locale}>
      <div className="vauth-sk" role="status" aria-label={t('Loading', locale)}>
        <i className="vauth-sk__eyebrow" />
        <i className="vauth-sk__title" />
        <i className="vauth-sk__lead" />
        <div className="vauth-sk__fields">{[0, 1].map((i) => (
          <span className="vauth-sk__field" key={i}>
            <i className="vauth-sk__label" />
            <i className="vauth-sk__input" />
          </span>
        ))}</div>
        <i className="vauth-sk__btn vauth-sk__btn--primary" />
      </div>
    </AuthShell>
  );
}
