import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { LangToggle } from '@/components/theme/lang-toggle';
import { getLocale } from '@/app/locale-action';
import { requireRole } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { getAvatarInfo } from '@/lib/avatar';
import { signOut } from '../actions';
import { Icon } from '@/components/ui/icon';
import { NavLinks, type NavGroup } from './nav-links';
import { withBadge } from './nav-badge';
import { countWaitingSalonReviews } from './reviews/salon-reviews';
import { AdminFrame } from './admin-frame';
import { AccountModalsProvider } from '@/components/account/account-modals';
import { ProfileCardButton } from '@/components/account/profile-card-button';
import { LogoIcon } from '@/components/ui/logo-icon';
import { LocaleProvider } from '@/lib/i18n/locale-context';
import { t } from '@/lib/i18n/translations';
import '@/app/admin-theme.css';
import '@/app/admin-people.css';
import '@/app/admin-home.css';
import { countAccountRequests } from '@/lib/admin/accounts';
import { AdminMenu } from './admin-menu';
import { ViewAsSwitcher } from '@/components/dev/view-as-switcher';

const ADMIN_GROUPS: NavGroup[] = [
  { label: 'Overview', items: [
    { href: '/admin', label: 'Control room', icon: 'grid' },
    { href: '/admin/schedule', label: 'Schedule', icon: 'calendar' },
  ] },
  { label: 'Salon', items: [
    { href: '/admin/services', label: 'Services', icon: 'scissors' },
    { href: '/admin/stylists', label: 'Stylists', icon: 'user' },
    { href: '/admin/holidays', label: 'Holidays', icon: 'sun' },
    { href: '/admin/blocked-slots', label: 'Blocked slots', icon: 'ban' },
    { href: '/admin/reviews', label: 'Reviews', icon: 'star' },
  ] },
  { label: 'Website', items: [
    { href: '/admin/gallery', label: 'Gallery', icon: 'image' },
    { href: '/admin/content', label: 'Content', icon: 'pen' },
    { href: '/admin/settings', label: 'Web settings', icon: 'cog' },
  ] },
  { label: 'Team', items: [
    { href: '/admin/people', label: 'Accounts', icon: 'shield' },
  ] },
];
// The receptionist (front desk) sees only bookings, the schedule and time off.
const DESK_GROUPS: NavGroup[] = [
  { label: 'Front desk', items: [
    { href: '/admin', label: 'Bookings', hint: 'Today and the days ahead', icon: 'grid' },
    { href: '/admin/schedule', label: 'Schedule', hint: 'Every salon appointment', icon: 'calendar' },
  ] },
  { label: 'Time off', items: [
    { href: '/admin/blocked-slots', label: 'Blocked slots', hint: 'Close some hours', icon: 'ban' },
    { href: '/admin/holidays', label: 'Holidays', hint: 'Close whole days', icon: 'sun' },
  ] },
];
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole(['receptionist'], '/admin');
  const isDesk = profile.role === 'receptionist';
  // reviews waiting for approval (the desk has no Reviews page, so it never counts)
  const [waiting, asked] = isDesk ? [0, 0] : await Promise.all([countWaitingSalonReviews(), countAccountRequests()]);
  const groups = (isDesk ? DESK_GROUPS : ADMIN_GROUPS).map((g) => ({ ...g, items: withBadge(withBadge(g.items, '/admin/reviews', waiting), '/admin/people', asked) }));
  // Same avatar resolution as the site header and staff desk: uploaded photo →
  // Google/email photo → DiceBear fallback (never just an initial).
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const seed = profile.email ?? profile.fullName ?? 'admin';
  const avatar = getAvatarInfo(user?.user_metadata ?? null, seed).src;

  const roleLabel = profile.role === 'webdev' ? 'Web dev' : 'Receptionist';
  const locale = await getLocale();
  const userMetadata = user?.user_metadata ?? null;
  const viewAs = profile.role === 'webdev' ? <ViewAsSwitcher current={profile.role} docked /> : null;

  return (
    <LocaleProvider locale={locale}>
    <AccountModalsProvider profile={profile} userMetadata={userMetadata} locale={locale}>
    <AdminFrame
      side={<>
        <Link href="/" className="side__back" target="_blank" rel="noopener noreferrer"><Icon name="arrowLeft" className="ic" /> <span className="side__back-txt">{t('Back to site', locale)}</span></Link>
        <div className="side__brand">
          <Link href="/" className="side__home" target="_blank" rel="noopener noreferrer" aria-label={t('Vero Salon home page', locale)} data-tip={t('Home page', locale)}>
            <span className="side__logo" aria-hidden="true"><LogoIcon /></span>
            <span className="side__brand-name"><b>Vero Salon</b><small>{t(isDesk ? 'Front desk' : 'Control room', locale)}</small></span>
          </Link>
          {/* phones only: the app bar shows the role; on desktop it sits on the profile card */}
          <span className={`role-badge side__brand-role${profile.role === 'webdev' ? ' role-badge--dev' : ''}`}>{t(roleLabel, locale)}</span>
        </div>
        <AdminMenu groups={groups} me={{ avatar, name: profile.fullName ?? profile.email ?? 'You', badge: roleLabel }} extra={viewAs} />
        <NavLinks groups={groups} />
        <div className="side__foot">
          <ProfileCardButton className="side__id side__me" avatar={avatar} name={profile.fullName ?? profile.email ?? 'You'} sub={profile.email} badge={roleLabel} badgeDev={profile.role === 'webdev'} />
          <LangToggle currentLocale={locale} className="side__lang" />
          <span className="side__foot-theme"><ThemeToggle /></span>
          {viewAs}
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
