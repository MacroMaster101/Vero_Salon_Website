'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { MouseEvent, ReactNode } from 'react';
import { BrandLink } from '@/components/site/brand-link';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';
import { CAME_FROM } from './booking-provider';

/** The booking page's own header: no menu to wander off into, only what helps to finish. `children` are the steps, `account` the way to sign in or the account menu. */
export function BookingBar({ children, account, locale }: { children?: ReactNode; account?: ReactNode; locale: string }) {
  const router = useRouter();
  const leave = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let from: string | null = null;
    try { from = sessionStorage.getItem(CAME_FROM); } catch {}
    if (!from) return; // came straight here: the link itself goes home
    e.preventDefault();
    router.push(from);
  };
  return (
    <header className="vbook__bar">
      <BrandLink label={t('Vero Salon home', locale)} />
      {children}
      <div className="vbook__acts">
        <LangToggle currentLocale={locale} />
        <ThemeToggle />
        {/* in its own fragment: it comes from the server, and React asks for a key when it is still on its way among siblings */}
        <>{account}</>
        <Link className="vbook__close" href="/" aria-label={t('Close booking', locale)} onClick={leave}><Icon name="xmark" size={18} /></Link>
      </div>
    </header>
  );
}
