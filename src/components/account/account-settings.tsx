'use client';
import { useState, useTransition } from 'react';
import { downloadMyData } from '@/app/account/security-actions';
import { DeleteAccount } from '@/app/account/delete-account';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon } from '@/components/ui/icon';
import type { SignInMethods } from '@/lib/account/sign-in-methods';
import { t } from '@/lib/i18n/translations';

/** Language and theme, a copy of what the site keeps, and deleting the account. `top`: the owner or web developer, whom nobody at the salon removes. `canDelete`: customers only; the team
 *  is removed from the People page, or their chair would be left without anyone. */
export function AccountSettings({ canDelete, top, ways, locale }: { canDelete: boolean; top: boolean; ways: SignInMethods | null; locale: string }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const download = () => start(async () => {
    setError(null);
    const res = await downloadMyData().catch(() => ({ error: 'Something went wrong. Please try again.' }));
    if ('error' in res) { setError(res.error); return; }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' }));
    link.download = 'vero-salon-my-data.json';
    link.click();
    URL.revokeObjectURL(link.href);
  });

  return (
    <>
      <section className="vacc-set">
        <h3>{t('Language and look', locale)}</h3>
        <div className="vacc-row vacc-row--slim"><p><b>{t('Language', locale)}</b></p><LangToggle currentLocale={locale} /></div>
        <div className="vacc-row vacc-row--slim"><p><b>{t('Light or dark', locale)}</b></p><ThemeToggle /></div>
      </section>

      <section className="vacc-set">
        <h3>{t('Your data', locale)}</h3>
        <div className="vacc-row">
          <span className="vacc-row__ic"><Icon name="download" size={20} /></span>
          <p><b>{t('Download my data', locale)}</b><small>{t('Your details and bookings, in one file.', locale)}</small></p>
          <button type="button" className="vacc-btn" disabled={busy} onClick={download}>{t(busy ? 'Working…' : 'Download', locale)}</button>
        </div>
        {error && <p className="vacc__note is-bad" role="alert">{t(error, locale)}</p>}
      </section>

      <section className="vacc-set">
        <h3>{t('Delete account', locale)}</h3>
        {canDelete ? ways && <DeleteAccount hasPassword={ways.password} locale={locale} /> : <p className="vacc-set__text">{t(top ? 'This account runs the salon, so it can only be removed by the web developer.' : 'This is a team account. Ask the salon owner to remove it.', locale)}</p>}
      </section>
    </>
  );
}
