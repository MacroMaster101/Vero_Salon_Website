'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSignInMethods } from '@/app/account/security-actions';
import { signOut } from '@/app/admin/actions';
import { Icon, type IconName } from '@/components/ui/icon';
import type { CameBack, SignInMethods } from '@/lib/account/sign-in-methods';
import { avatarSrc, type UserMetadata } from '@/lib/avatar';
import { ROLE_NAMES } from '@/lib/auth/role-names';
import { t } from '@/lib/i18n/translations';
import type { Profile } from '@/lib/supabase/auth';
import type { AccountModal } from './account-modals';
import { AccountBookings } from './account-bookings';
import { AccountSecurity } from './account-security';
import { AccountSettings } from './account-settings';
import { AvatarImg } from './avatar-img';
import { ProfileEditor } from './profile-editor';

const PARTS: { id: AccountModal; label: string; icon: IconName; about: string }[] = [
  { id: 'profile', label: 'Profile', icon: 'user', about: 'Your picture, and how the salon reaches you.' },
  { id: 'bookings', label: 'Bookings', icon: 'calendar', about: 'Change the time, cancel, or rate your stylist.' },
  { id: 'security', label: 'Security', icon: 'shield', about: 'How you sign in, and where you are signed in.' },
  { id: 'settings', label: 'Settings', icon: 'cog', about: 'Language, look and your data.' },
];

/** The account window: who you are and its parts on the left (on top, on phones), the open one beside it. Styles: account.css. */
export function AccountWindow({ part, onPart, onClose, profile, userMetadata, cameBack, locale }: {
  part: AccountModal; onPart: (p: AccountModal) => void; onClose: () => void;
  profile: Profile; userMetadata?: UserMetadata | null; cameBack: CameBack | null; locale: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [part]);
  const [ways, setWays] = useState<SignInMethods | null>(null);
  const loadWays = useCallback(() => getSignInMethods().then(setWays, () => {}), []);
  useEffect(() => { loadWays(); }, [loadWays]);
  const role = ROLE_NAMES[profile.role];
  const seed = profile.email ?? profile.fullName ?? 'guest';
  const now = PARTS.find((p) => p.id === part)!;

  return (
    <dialog ref={ref} className="vacc" aria-label={t(now.label, locale)} onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onClick={(e) => { if ((e.target as Element).closest('a')) onClose(); }}>
      <div className="vacc__in" tabIndex={-1} autoFocus>
        <aside className="vacc__side">
          <div className="vacc__me">
            <AvatarImg src={avatarSrc(userMetadata, seed)} seed={seed} className="vacc__face" />
            <p><b>{profile.fullName || t('Account', locale)}</b><small>{profile.email}</small>{role && <em>{t(role, locale)}</em>}</p>
          </div>
          <nav className="vacc__nav" aria-label={t('Account', locale)} style={{ ['--at' as string]: PARTS.indexOf(now) }}>
            {PARTS.map((p) => (
              <button key={p.id} type="button" aria-current={p.id === part || undefined} onClick={() => onPart(p.id)}>
                <Icon name={p.icon} size={19} /><span>{t(p.label, locale)}</span>
              </button>
            ))}
          </nav>
          <form action={signOut} className="vacc__out"><button type="submit"><Icon name="logout" size={19} /><span>{t('Sign out', locale)}</span></button></form>
        </aside>
        <div className="vacc__main">
          <header className="vacc__head"><h2>{t(now.label, locale)}</h2><p>{t(now.about, locale)}</p></header>
          <div className="vacc__body" ref={body}>
            {/* stays in place, so a look at the bookings doesn't lose what was typed */}
            <div hidden={part !== 'profile'}>
              <ProfileEditor seed={seed} initialName={profile.fullName ?? ''} initialPhone={profile.phone ?? ''} userMetadata={userMetadata} email={profile.email} locale={locale} />
            </div>
            {part === 'bookings' && <AccountBookings locale={locale} />}
            {part === 'security' && <AccountSecurity email={profile.email} ways={ways} reload={loadWays} cameBack={cameBack} locale={locale} />}
            {part === 'settings' && <AccountSettings canDelete={profile.realRole === 'user' && profile.role === 'user'} top={profile.realRole === 'owner' || profile.realRole === 'webdev'} ways={ways} locale={locale} />}
          </div>
        </div>
        <button type="button" className="vacc__x" aria-label={t('Close', locale)} onClick={onClose}><Icon name="xmark" size={19} /></button>
      </div>
    </dialog>
  );
}
