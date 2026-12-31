import type { Metadata } from 'next';
import { getLocale } from '@/app/locale-action';
import { LegalPage } from '@/components/site/legal-page';
import { PRIVACY, TERMS } from '@/components/site/legal-text';
import { FrontDesk } from '@/components/site/scenes/front-desk';
import { Icon, type IconName } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';

export const metadata: Metadata = {
  title: 'Terms of Service — Vero Salon',
  description: 'The terms for booking and using Vero Salon’s website and services.',
  alternates: { canonical: '/terms' },
};

const TICKETS: { icon: IconName; text: string }[] = [
  { icon: 'calendar', text: 'No deposit needed' }, { icon: 'cash', text: 'Pay at the salon' }, { icon: 'people', text: 'Walk-ins welcome' },
];

export default async function TermsPage() {
  const locale = await getLocale();
  return <>
    <LegalPage text={TERMS} other={PRIVACY} locale={locale} ask="Call the salon about anything in these terms."
      lead="The simple terms for booking with Vero Salon and using this website.">
      <ul className="vlegal__tickets" aria-label={t('In short', locale)}>
        {TICKETS.map((x) => <li key={x.text}><Icon name={x.icon} size={26} /><span>{t(x.text, locale)}</span></li>)}
      </ul>
    </LegalPage>
    <FrontDesk />
  </>;
}
