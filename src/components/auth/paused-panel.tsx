'use client';
import Link from 'next/link';
import { AuthPanel } from '@/components/auth/auth-shell';
import { FormError } from '@/components/auth/form-error';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';
import { whatsappNumber } from '@/lib/whatsapp';
import type { SignInClosed } from './auth-popup';

/** In the sign-in pop-up while customers can't sign in (Web settings): what they can do instead, and the way in for the team.
 *  `onBook`: they are on the booking already, so closing is enough. Styles: auth.css. */
export function PausedPanel({ closed, notice, onBook, onTeam, locale }: { closed: SignInClosed; notice?: string | null; onBook?: () => void; onTeam: () => void; locale: string }) {
  const wa = whatsappNumber(closed.phone);
  const book = <><Icon name="calendar" size={22} /><span><b>{t('Book without an account', locale)}</b><small>{t('We only need your name and number', locale)}</small></span></>;
  return (
    <AuthPanel locale={locale}>
      <h1 className="h-section auth__title">{t('Sign-in is', locale)} <em>{t('paused', locale)}</em></h1>
      <p className="auth__lead">{t(closed.message ?? "Customer accounts are switched off for now. They'll be back soon, with everything still in them.", locale)}</p>
      {notice && <FormError>{t(notice, locale)}</FormError>}
      <div className="vpause">
        {closed.canBook && (onBook
          ? <button type="button" className="vpause__go is-main" onClick={onBook}>{book}</button>
          : <Link href="/book" className="vpause__go is-main">{book}</Link>)}
        <p>{t(closed.canBook ? 'To change or cancel a visit' : 'To book, change or cancel a visit', locale)}</p>
        <a className="vpause__go" href={`tel:${closed.phone.replace(/\s/g, '')}`}><Icon name="phone" size={20} /><span><b>{t('Call', locale)}</b><small>{closed.phone}</small></span></a>
        {wa && <a className="vpause__go is-wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener"><WhatsAppIcon size={22} /><span><b lang="en">WhatsApp</b><small>{t('Send a message', locale)}</small></span></a>}
      </div>
      <p className="vauth__swap">{t('Work at Vero Salon?', locale)}{' '}<button type="button" onClick={onTeam}>{t('Team sign in', locale)}</button></p>
    </AuthPanel>
  );
}
