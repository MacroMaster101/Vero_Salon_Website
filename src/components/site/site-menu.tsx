'use client';
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/app/admin/actions';
import { useAccountModals, type AccountModal } from '@/components/account/account-modals';
import { AvatarImg } from '@/components/account/avatar-img';
import { useAuthPopup } from '@/components/auth/auth-popup';
import { signInPath } from '@/lib/auth/sign-in-path';
import { useSalon } from '@/components/site/salon-choice';
import { useActiveSection } from '@/components/site/use-active-section';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon, type IconName } from '@/components/ui/icon';
import { LogoIcon } from '@/components/ui/logo-icon';
import { isMenuGroupActive, siteMenu, type MenuCategory, type MenuGroup } from '@/lib/site-navigation';
import { t } from '@/lib/i18n/translations';

const MENU_ID = 'site-menu';
/** Tablets show every page at once; keep in step with tablet.css. */
const ROOMY = '(min-width: 600px) and (min-height: 600px)';
const watchRoomy = (cb: () => void) => { const q = window.matchMedia(ROOMY); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb); };
const ACCOUNT_LINKS: { modal: AccountModal; label: string; icon: IconName }[] = [
  { modal: 'profile', label: 'Profile', icon: 'user' },
  { modal: 'bookings', label: 'My bookings', icon: 'calendar' },
  { modal: 'security', label: 'Security', icon: 'shield' },
  { modal: 'settings', label: 'Settings', icon: 'cog' },
];

/** The header's menu button (phones and tablets). */
export function SiteMenuButton({ locale }: { locale: string }) {
  return (
    <button type="button" className="vmenu-btn" aria-haspopup="dialog" aria-controls={MENU_ID} aria-label={t('Open menu', locale)}
      onClick={() => {
        const menu = document.getElementById(MENU_ID) as HTMLDialogElement | null;
        menu?.showModal();
        menu?.querySelector<HTMLElement>('.vmenu__sheet')?.focus(); // not the logo, which would get a focus ring
      }}>
      <i /><i />
    </button>
  );
}

/** What an entry shows while closed: its name, a note and a photo. */
function Face({ group, locale }: { group: MenuGroup; locale: string }) {
  return (
    <>
      <span className="vmenu__words"><b>{t(group.label, locale)}</b><small>{t(group.note, locale)}</small></span>
      <span className="vmenu__pic" aria-hidden="true"><Image src={group.photo} alt="" fill sizes="max(240px, 12vw)" style={{ objectPosition: group.focus }} /><i><Icon name="chevron" size={16} /></i></span>
    </>
  );
}

/** One entry that folds open to the same links and notes as the desktop dropdown. */
function Fold({ group, active, open, roomy, path, locale, onToggle, onGo }: { group: MenuGroup; active: boolean; open: boolean; roomy: boolean; path: string; locale: string; onToggle: () => void; onGo: () => void }) {
  const id = `site-menu-${group.id}`;
  return (
    <>
      {roomy
        ? <Link href={group.href} className={`vmenu__top${active ? ' is-active' : ''}`} onClick={onGo}><Face group={group} locale={locale} /></Link>
        : <button type="button" className={`vmenu__top${active ? ' is-active' : ''}`} aria-expanded={open} aria-controls={id} onClick={onToggle}>
            <Face group={group} locale={locale} />
          </button>}
      <div id={id} className="vmenu__fold" inert={!open && !roomy}>
        <div>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={link.href === path ? 'page' : undefined} onClick={onGo}>
                  <span aria-hidden="true"><Icon name={link.icon} size={18} /></span>
                  <span><b>{t(link.label, locale)}</b><small>{t(link.note, locale)}</small></span>
                </Link>
              </li>
            ))}
          </ul>
          {group.id === 'services' && <Link className="vmenu__all" href={group.href} onClick={onGo}>{t('All services and prices', locale)}<Icon name="chevron" size={15} /></Link>}
        </div>
      </div>
    </>
  );
}

/** The menu drops down from the top: the same entries as the desktop row as
    photo cards. On phones, opening one unfolds its pages and the other cards share
    what room is left, so the sheet is always full; tablets show every page at once. Sign in (or your account) and
    a call button stay in reach at the bottom; booking and WhatsApp are already
    on the page. A
    native modal <dialog>, so focus stays inside it, Escape closes it and the
    page behind is inert. Styles: nav.css. */
export function SiteMenu({ categories, account, dash, phone, locale }: {
  categories: MenuCategory[];
  /** null when signed out */
  account: { name: string; avatar: string; seed: string } | null;
  dash: { href: string; label: string } | null;
  phone: string;
  locale: string;
}) {
  const path = usePathname();
  const section = useActiveSection(path);
  const ref = useRef<HTMLDialogElement>(null);
  const number = useSalon().salon?.phone ?? phone; // the salon they chose, or the main one
  const { openModal } = useAccountModals();
  const { open: openSignIn } = useAuthPopup();
  const close = () => ref.current?.close();
  const groups = siteMenu(categories);
  const roomy = useSyncExternalStore(watchRoomy, () => window.matchMedia(ROOMY).matches, () => false);
  const [open, setOpen] = useState(''); // one entry at a time; every visit starts with the cards
  const toggle = (id: string) => {
    setOpen(open === id ? '' : id);
    // once it has unfolded, make sure all of it is in view
    window.setTimeout(() => document.getElementById(`site-menu-${id}`)?.parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 340);
  };

  // rotating a tablet past the phone widths must not leave the menu over the desktop page
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => { if (wide.matches) ref.current?.close(); };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  // a tap outside the sheet lands on the dialog itself
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) close(); };

  const call = <a className="vmenu__call" href={`tel:${number.replace(/\s/g, '')}`} aria-label={`${t('Call the salon', locale)}: ${number}`}><Icon name="phone" size={22} /></a>;

  return (
    <dialog ref={ref} id={MENU_ID} className="vmenu" aria-label={t('Menu', locale)} onClick={onBackdrop} onClose={() => setOpen('')}>
      <div className="vmenu__sheet" tabIndex={-1}>
        <div className="vmenu__head">
          <Link className="vmenu__brand" href="/" onClick={close}><span aria-hidden="true"><LogoIcon /></span><b>Vero Salon</b></Link>
          <LangToggle currentLocale={locale} />
          <ThemeToggle />
          <button type="button" className="vmenu__x" onClick={close} aria-label={t('Close menu', locale)}><Icon name="xmark" size={20} /></button>
        </div>

        <div className="vmenu__body">
          <nav aria-label={t('Primary navigation', locale)}>
            <ul className="vmenu__list">
              {groups.map((group, i) => {
                const active = isMenuGroupActive(group, path, section);
                return (
                  <li key={group.id} className={group.links.length && open === group.id ? 'is-open' : undefined} style={{ ['--i' as string]: i }}>
                    {group.links.length
                      ? <Fold group={group} active={active} open={open === group.id} roomy={roomy} path={path} locale={locale} onToggle={() => toggle(group.id)} onGo={close} />
                      : <Link href={group.href} className={`vmenu__top${active ? ' is-active' : ''}`} aria-current={group.href === path ? 'page' : undefined} onClick={close}><Face group={group} locale={locale} /></Link>}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="vmenu__foot">
          {account ? (
            <section className="vmenu__me" aria-label={t('Account', locale)}>
              <div className="vmenu__who">
                <AvatarImg src={account.avatar} seed={account.seed} className="vmenu__avatar" />
                <b>{account.name}</b>
                <form action={signOut}><button type="submit" className="vmenu__out" aria-label={t('Sign out', locale)}><Icon name="logout" size={18} /></button></form>
                {call}
              </div>
              {dash && <a className="vmenu__dash" href={dash.href}><Icon name="grid" size={17} />{dash.label}<Icon name="chevron" size={16} /></a>}
              <div className="vmenu__acts">
                {ACCOUNT_LINKS.map((item) => <button key={item.modal} type="button" onClick={() => { close(); openModal(item.modal); }}><Icon name={item.icon} size={19} />{t(item.label, locale)}</button>)}
              </div>
            </section>
          ) : (
            <a className="vmenu__signin" href={signInPath()} onClick={(e) => { openSignIn?.(e); if (e.defaultPrevented) close(); }}>
              <span className="vmenu__signin-ic"><Icon name="user" size={21} /></span>
              <span><b>{t('Sign in', locale)}</b><small>{t('Your bookings in one place', locale)}</small></span>
              <Icon name="chevron" size={19} />
            </a>
          )}
          {!account && call}
        </div>
      </div>
    </dialog>
  );
}
