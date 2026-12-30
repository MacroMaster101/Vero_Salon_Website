import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { LangToggle } from '@/components/theme/lang-toggle';
import { getLocale } from '@/app/locale-action';
import { requireRole } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { getAvatarInfo } from '@/lib/avatar';
import { signOut } from '@/app/admin/actions';
import { Icon } from '@/components/ui/icon';
import { LogoIcon } from '@/components/ui/logo-icon';
import { NavLinks, type NavGroup } from '@/app/admin/(protected)/nav-links';
import { withBadge } from '@/app/admin/(protected)/nav-badge';
import { countWaitingSalonReviews } from '@/app/admin/(protected)/reviews/salon-reviews';
import { AdminFrame } from '@/app/admin/(protected)/admin-frame';
import { AccountModalsProvider } from '@/components/account/account-modals';
import { ProfileCardButton } from '@/components/account/profile-card-button';
import { AdminMenu } from '@/app/admin/(protected)/admin-menu';
import { LocaleProvider } from '@/lib/i18n/locale-context';
import { t } from '@/lib/i18n/translations';
import '@/app/admin-theme.css';
import '@/app/admin-people.css';
import '@/app/admin-home.css';

// Same frame as the admin console and staff desk (sidebar, or an app bar
// with a menu on phones), in plain language for the shop owner.
const OWNER_GROUPS: NavGroup[] = [
  { label: 'Today', items: [
    { href: '/owner', label: 'Home', icon: 'grid' },
    { href: '/owner/bookings', label: 'Bookings', icon: 'calendar' },
    { href: '/owner/my-day', label: 'My day', icon: 'clock' },
  ] },
  { label: 'Shop', items: [
    { href: '/owner/services', label: 'Prices & services', icon: 'scissors' },
    { href: '/owner/team', label: 'My team', icon: 'people' },
    { href: '/owner/accounts', label: 'Accounts', icon: 'shield' },
    { href: '/owner/photos', label: 'Photos', icon: 'image' },
    { href: '/owner/reviews', label: 'Reviews', icon: 'star' },
  ] },
  { label: 'Schedule', items: [
    { href: '/owner/time-off', label: 'Days off & blocks', icon: 'ban' },
    { href: '/owner/hours', label: 'Booking hours', icon: 'sun' },
  ] },
];
const ROLE_LABEL: Record<string, string> = { owner: 'Owner', webdev: 'Web dev' };

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(['owner'], '/owner'); // webdev always passes
  const [locale, waiting] = await Promise.all([getLocale(), countWaitingSalonReviews()]);
  const groups = OWNER_GROUPS.map((g) => ({ ...g, items: withBadge(g.items, '/owner/reviews', waiting) }));
  // Same avatar resolution as the site header and staff desk: uploaded photo →
  // Google/email photo → DiceBear fallback (never just an initial).
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const seed = profile.email ?? profile.fullName ?? 'owner';
  const avatar = getAvatarInfo(user?.user_metadata ?? null, seed).src;
  const roleLabel = ROLE_LABEL[profile.role] ?? 'Owner';
  const isDev = profile.role === 'webdev';
  const name = profile.fullName ?? profile.email ?? 'You';
  const sub = profile.email;

  return (
    <LocaleProvider locale={locale}>
    <AccountModalsProvider profile={profile} userMetadata={user?.user_metadata ?? null} locale={locale}>
    <AdminFrame
      side={<>
        <Link href="/" className="side__back" target="_blank" rel="noopener noreferrer"><Icon name="arrowLeft" className="ic" /> <span className="side__back-txt">{t('Back to site', locale)}</span></Link>
        <div className="side__brand">
          <Link href="/" className="side__home" target="_blank" rel="noopener noreferrer" aria-label={t('Vero Salon home page', locale)} data-tip={t('Home page', locale)}>
            <span className="side__logo" aria-hidden="true"><LogoIcon /></span>
            <span className="side__brand-name"><b>Vero Salon</b><small>{t('My shop', locale)}</small></span>
          </Link>
          <span className={`role-badge side__brand-role${isDev ? ' role-badge--dev' : ''}`}>{t(roleLabel, locale)}</span>
        </div>
        <AdminMenu groups={groups} root="/owner" me={{ avatar, name, badge: roleLabel }} />
        <NavLinks groups={groups} root="/owner" />
        <div className="side__foot">
          <ProfileCardButton className="side__id side__me" avatar={avatar} name={name} sub={sub} badge={roleLabel} badgeDev={isDev} />
          <LangToggle currentLocale={locale} className="side__lang" />
          <span className="side__foot-theme"><ThemeToggle /></span>
          <form action={signOut}><button className="side__signout" type="submit" data-tip={t('Sign out', locale)} aria-label={t('Sign out', locale)}><Icon name="logout" className="ic" /><span className="side__label">{t('Sign out', locale)}</span></button></form>
        </div>
      </>}
    >
      {children}
    </AdminFrame>
    </AccountModalsProvider>
    </LocaleProvider>
  );
}
