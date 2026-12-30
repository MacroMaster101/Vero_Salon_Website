import type { Metadata } from 'next';
import { getLocale } from '@/app/locale-action';
import { AuthShell } from '@/components/auth/auth-shell';
import { Icon } from '@/components/ui/icon';
import { getUser } from '@/lib/supabase/auth';
import { t } from '@/lib/i18n/translations';

// Where a staff invite link lands. The link works once, so it is only used when
// they press the button: a chat app's preview opens this page too.
export const metadata: Metadata = { title: 'Join the team', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function JoinPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const [{ token }, user, locale] = await Promise.all([searchParams, getUser(), getLocale()]);
  const good = typeof token === 'string' && /^[\w-]{16,200}$/.test(token);
  return (
    <main>
      <AuthShell back={{ href: '/', label: t('Back to home', locale) }} locale={locale}>
        <h1 className="h-section auth__title">{t(good ? 'Welcome to the team' : 'This link is not complete', locale)}</h1>
        {good ? (
          <>
            <p className="auth__lead">{t('Vero Salon made you a login. It takes two steps:', locale)}</p>
            <ol className="vjoin">
              <li><Icon name="lock" size={20} />{t('Choose a password', locale)}</li>
              <li><Icon name="user" size={20} />{t('Make your card: photo, description, skills and tools', locale)}</li>
            </ol>
            {user && <p className="auth__lead">{t('You are signed in as', locale)} <b>{user.email}</b>. {t('This signs you out of that account.', locale)}</p>}
            {/* a plain link: next/link would load it early and use the invite up */}
            <a className="btn btn--primary btn--lg vjoin__go" href={`/auth/confirm?type=invite&next=${encodeURIComponent('/reset-password')}&token_hash=${token}`}>{t('Join now', locale)}</a>
          </>
        ) : <p className="auth__lead">{t('Copy the whole link from the message, or ask the salon for a new one.', locale)}</p>}
      </AuthShell>
    </main>
  );
}
