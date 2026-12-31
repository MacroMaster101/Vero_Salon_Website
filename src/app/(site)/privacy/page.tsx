import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocale } from '@/app/locale-action';
import { LegalPage } from '@/components/site/legal-page';
import { PRIVACY, TERMS } from '@/components/site/legal-text';
import { OpenSettings } from '@/components/site/open-settings';
import { SafeRoom } from '@/components/site/scenes/safe-room';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';
import { getProfile } from '@/lib/supabase/auth';

export const metadata: Metadata = {
  title: 'Privacy Policy — Vero Salon',
  description: 'How Vero Salon collects, uses, stores and deletes your data.',
  alternates: { canonical: '/privacy' },
};

const PROMISES = ['We never sell your data', 'No ad trackers', 'Delete your data anytime'];

export default async function PrivacyPage() {
  const [locale, profile] = await Promise.all([getLocale(), getProfile()]);
  return <>
    <LegalPage text={PRIVACY} other={TERMS} locale={locale} ask="Call the salon for any privacy request."
      lead="What we collect when you book or create an account, why we collect it, and how to have it removed."
      action={profile ? <OpenSettings /> : <Link className="home-btn home-btn--ghost" href="/privacy?account=login" scroll={false} rel="nofollow">{t('Sign in', locale)}</Link>}>
      <ul className="vlegal__promises" aria-label={t('In short', locale)}>
        {PROMISES.map((p) => <li key={p}><Icon name="check" size={18} />{t(p, locale)}</li>)}
      </ul>
    </LegalPage>
    <SafeRoom />
  </>;
}
