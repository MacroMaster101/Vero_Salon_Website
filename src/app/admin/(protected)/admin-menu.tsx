'use client';
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAccountModals, type AccountModal } from '@/components/account/account-modals';
import { AvatarImg } from '@/components/account/avatar-img';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon, type IconName } from '@/components/ui/icon';
import { LogoIcon } from '@/components/ui/logo-icon';
import { useLocale, useT } from '@/lib/i18n/locale-context';
import { signOut } from '../actions';
import type { NavGroup } from './nav-links';

const ACCOUNT: { modal: AccountModal; label: string; icon: IconName }[] = [
  { modal: 'profile', label: 'Profile', icon: 'user' },
  { modal: 'bookings', label: 'My bookings', icon: 'calendar' },
  { modal: 'security', label: 'Security', icon: 'shield' },
  { modal: 'settings', label: 'Settings', icon: 'cog' },
];

/**
 * The desks' menu on phones: a button in the app bar, and the sheet it drops
 * from the top, like the site's own menu (site-menu.tsx, styles in nav.css).
 * It has the same pages as the desktop sidebar, then you and Sign out.
 */
export function AdminMenu({ groups, root = '/admin', me, extra }: {
  groups: NavGroup[];
  root?: string;
  me: { name: string; avatar: string; badge: string };
  /** one more button under the account ones (the web dev's "View as") */
  extra?: ReactNode;
}) {
  const tr = useT();
  const locale = useLocale();
  const path = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const { openModal } = useAccountModals();
  const close = () => ref.current?.close();
  // with only a few pages each one gets a full-width card with a line of help
  const few = groups.reduce((n, g) => n + g.items.length, 0) <= 4;
  const waiting = groups.some((g) => g.items.some((i) => !!i.badge));

  // turning a tablet to the desktop width must not leave the menu over the sidebar
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 861px)');
    const onChange = () => { if (wide.matches) ref.current?.close(); };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  // a tap outside the sheet lands on the dialog itself
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => { if (e.target === e.currentTarget) close(); };

  return (
    <>
      <button type="button" className="vmenu-btn" aria-haspopup="dialog" aria-label={tr('Open menu')}
        onClick={() => { ref.current?.showModal(); ref.current?.querySelector<HTMLElement>('.vmenu__sheet')?.focus(); }}>
        <i /><i />{waiting && <b className="nav-dot" aria-label={tr('Something is waiting')} />}
      </button>
      <dialog ref={ref} className={`vmenu vmenu--desk${few ? ' is-few' : ''}`} aria-label={tr('Menu')} onClick={onBackdrop}>
        <div className="vmenu__sheet" tabIndex={-1}>
          <div className="vmenu__head">
            <Link className="vmenu__brand" href={root} onClick={close}><span aria-hidden="true"><LogoIcon /></span><b>Vero Salon</b></Link>
            <LangToggle currentLocale={locale} />
            <ThemeToggle />
            <button type="button" className="vmenu__x" onClick={close} aria-label={tr('Close menu')}><Icon name="xmark" size={20} /></button>
          </div>

          <nav className="vmenu__body" aria-label={tr('Menu')}>
            {groups.map((g) => (
              <section key={g.label} className="vdesk" style={{ flexGrow: Math.ceil(g.items.length / (few ? 1 : 2)) }}>
                {groups.length > 1 && g.label && <h2>{tr(g.label)}</h2>}
                <ul>
                  {g.items.map((i) => {
                    // the first page only matches exactly, so it doesn't stay lit on the others
                    const active = i.href === root ? path === root : path.startsWith(i.href);
                    return (
                      <li key={i.href}>
                        <Link href={i.href} aria-current={active ? 'page' : undefined} onClick={close}>
                          <span aria-hidden="true"><Icon name={i.icon} size={few ? 26 : 20} /></span>
                          <b>{tr(i.label)}{few && i.hint && <small>{tr(i.hint)}</small>}</b>
                          {!!i.badge && <em aria-label={`${i.badge} ${tr('waiting')}`}>{i.badge > 99 ? '99+' : i.badge}</em>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>

          <div className="vmenu__foot">
            <section className="vmenu__me" aria-label={tr('Account')}>
              <div className="vmenu__who">
                <AvatarImg src={me.avatar} seed={me.name} className="vmenu__avatar" />
                <div className="vdesk__who"><b>{me.name}</b><small>{tr(me.badge)}</small></div>
                <form action={signOut}><button type="submit" className="vmenu__out" aria-label={tr('Sign out')}><Icon name="logout" size={18} /></button></form>
              </div>
              <div className="vmenu__acts">
                {ACCOUNT.map((item) => <button key={item.modal} type="button" onClick={() => { close(); openModal(item.modal); }}><Icon name={item.icon} size={19} />{tr(item.label)}</button>)}
              </div>
              {extra}
              <a className="vdesk__site" href="/" target="_blank" rel="noopener noreferrer" onClick={close}><Icon name="external" size={17} />{tr('View site')}</a>
            </section>
          </div>
        </div>
      </dialog>
    </>
  );
}
