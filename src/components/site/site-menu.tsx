'use client';
import { useEffect, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/app/admin/actions';
import { useAccountModals, type AccountModal } from '@/components/account/account-modals';
import { AvatarImg } from '@/components/account/avatar-img';
import { useBooking } from '@/components/booking/booking-provider';
import { useActiveSection } from '@/components/site/use-active-section';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon, type IconName } from '@/components/ui/icon';
import { LogoIcon } from '@/components/ui/logo-icon';
import { SIDE_MENU } from '@/lib/site-navigation';
import { t } from '@/lib/i18n/translations';

const MENU_ID = 'site-menu';
const ACCOUNT_LINKS: { modal: AccountModal; label: string; icon: IconName }[] = [
  { modal: 'bookings', label: 'My bookings', icon: 'calendar' },
  { modal: 'profile', label: 'Profile', icon: 'user' },
  { modal: 'settings', label: 'Settings', icon: 'cog' },
];

/** The header's menu button (phones and tablets). */
export function SiteMenuButton({ locale }: { locale: string }) {
  return (
    <button type="button" className="vmenu-btn" aria-haspopup="dialog" aria-controls={MENU_ID} aria-label={t('Open menu', locale)}
      onClick={() => (document.getElementById(MENU_ID) as HTMLDialogElement | null)?.showModal()}>
      <i /><i />
    </button>
  );
}

/** The side menu: sign in (or your account) first, then every page as a direct
    link, then language and theme, with booking and the
    phone always in reach at the bottom. A native modal <dialog>, so focus stays
    inside it, Escape closes it and the page behind is inert. Styles: nav.css. */
export function SiteMenu({ account, dash, phone, locale }: {
  /** null when signed out */
  account: { name: string; avatar: string; seed: string } | null;
  dash: { href: string; label: string } | null;
  phone: string;
  locale: string;
}) {
  const path = usePathname();
  const section = useActiveSection(path);
  const ref = useRef<HTMLDialogElement>(null);
  const { openBooking, enabled } = useBooking();
  const { openModal } = useAccountModals();
  const close = () => ref.current?.close();

  // rotating a tablet past the phone widths must not leave the menu over the desktop page
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => { if (wide.matches) ref.current?.close(); };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  // a tap outside the sheet lands on the dialog itself
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) close(); };

  return (
    <dialog ref={ref} id={MENU_ID} className="vmenu" aria-label={t('Menu', locale)} onClick={onBackdrop}>
      <div className="vmenu__sheet">
        <div className="vmenu__head">
          <Link className="vmenu__brand" href="/" onClick={close}><span aria-hidden="true"><LogoIcon /></span><b>Vero Salon</b></Link>
          <button type="button" className="vmenu__x" onClick={close} aria-label={t('Close menu', locale)}><Icon name="xmark" size={20} /></button>
        </div>

        <div className="vmenu__body">
          {account ? (
            <section className="vmenu__me" aria-label={t('Account', locale)}>
              <div className="vmenu__who">
                <AvatarImg src={account.avatar} seed={account.seed} className="vmenu__avatar" />
                <b>{account.name}</b>
                <form action={signOut}><button type="submit" className="vmenu__out" aria-label={t('Sign out', locale)}><Icon name="logout" size={18} /></button></form>
              </div>
              {dash && <a className="vmenu__dash" href={dash.href}><Icon name="grid" size={17} />{dash.label}<Icon name="chevron" size={16} /></a>}
              <div className="vmenu__acts">
                {ACCOUNT_LINKS.map((item) => <button key={item.modal} type="button" onClick={() => { close(); openModal(item.modal); }}><Icon name={item.icon} size={19} />{t(item.label, locale)}</button>)}
              </div>
            </section>
          ) : (
            <a className="vmenu__signin" href="/login">
              <span className="vmenu__signin-ic"><Icon name="user" size={21} /></span>
              <span><b>{t('Sign in', locale)}</b><small>{t('Your bookings in one place', locale)}</small></span>
              <Icon name="chevron" size={19} />
            </a>
          )}

          <nav aria-label={t('Primary navigation', locale)}>
            <ul className="vmenu__list">
              {SIDE_MENU.map((link, i) => {
                const active = path === '/' ? link.sections.includes(section) : link.href === path;
                return (
                  <li key={link.href} style={{ ['--i' as string]: i }}>
                    <Link href={link.href} className={active ? 'is-active' : undefined} aria-current={link.href === path ? 'page' : undefined} onClick={close}>
                      <span><Icon name={link.icon} size={19} /></span>{t(link.label, locale)}<Icon name="chevron" size={16} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="vmenu__prefs"><LangToggle currentLocale={locale} /><ThemeToggle /></div>
        </div>

        <div className="vmenu__foot">
          {enabled && <button type="button" className="home-btn home-btn--primary" onClick={() => { close(); openBooking(); }}><Icon name="calendar" size={17} />{t('Book a visit', locale)}</button>}
          <a className="vmenu__call" href={`tel:${phone.replace(/\s/g, '')}`} aria-label={`${t('Call the salon', locale)}: ${phone}`}><Icon name="phone" size={18} />{!enabled && phone}</a>
        </div>
      </div>
    </dialog>
  );
}
