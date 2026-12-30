'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Icon } from '@/components/ui/icon';
import { safeNext } from '@/lib/auth/redirect';
import { askedForm, signInPath, type AccountForm } from '@/lib/auth/sign-in-path';
import { t } from '@/lib/i18n/translations';
import { AuthFrame } from './auth-shell';
import type { signInClosed } from '@/lib/settings/schema';

const load = () => import('./auth-forms');
type Forms = Awaited<ReturnType<typeof load>>;

export type SignInClosed = NonNullable<ReturnType<typeof signInClosed>>;
const isTeamPath = (next: string | null) => /^\/(admin|owner|staff)(\/|$)/.test(next ?? '');

type Details = { name: string; phone: string; email: string };
type Asked = { next?: string | null; email?: string; error?: string | null };
const Popup = createContext<{ open?: (e: MouseEvent, form?: AccountForm, email?: string) => void; newcomer: Details | null }>({ newcomer: null });

/** `open` goes on a link to signInPath(): a plain click opens the form right here. `newcomer`: what someone just signed up with. */
export const useAuthPopup = () => useContext(Popup);

const TITLES: Record<AccountForm, string> = { login: 'Sign in', signup: 'Create account', forgot: 'Reset password' };
const ERRORS: Record<string, string> = {
  oauth: 'Google sign-in failed. Please try again.',
  'email-half': 'One more step: open the link we sent to your other email too.',
  'email-failed': 'That link has expired or was already used. Ask for a new one.',
  expired: 'That reset link has expired or was already used — request a new one below.',
};

/** Sign in, sign up or ask for a new password without leaving the page, which updates itself once they are in. There
 *  are no pages for these: email links, Google and the team's own pages open this through signInPath().
 *  `closed`: customers can't sign in right now, so they see what they can do instead; the team's form is one press further. Styles: auth.css. */
export function AuthPopup({ signedIn, locale, closed = null, children }: { signedIn: boolean; locale: string; closed?: SignInClosed | null; children: ReactNode }) {
  const path = usePathname();
  const query = useSearchParams().toString();
  const [form, setForm] = useState<AccountForm | null>(null);
  const [asked, setAsked] = useState<Asked>({});
  const [on, setOn] = useState(path); // the page it was opened on: going to another one closes it
  const [forms, setForms] = useState<Forms | null>(null);
  const [team, setTeam] = useState(false); // while closed: someone from the salon signing in
  const [newcomer, setNewcomer] = useState<Details | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const shown = form !== null && forms !== null && on === path && !signedIn;
  if (signedIn && form) setForm(null); // signed in elsewhere: it must not come back when they sign out
  const next = asked.next || (path === '/' ? '' : path); // where Google and the email link bring them back to
  useEffect(() => { if (shown && !dialog.current?.open) dialog.current?.showModal(); }, [shown]);

  // the forms come once the page has settled, so they never slow it down and still open at once
  useEffect(() => {
    if (signedIn) return;
    const timer = window.setTimeout(() => { load().then(setForms, () => {}); }, 2500);
    return () => window.clearTimeout(timer);
  }, [signedIn]);

  // the address asks for it (signInPath): open it, and clean the address so a refresh doesn't again
  useEffect(() => {
    const q = new URLSearchParams(query);
    const wanted = askedForm(q.get('account'));
    if (!wanted) return;
    const ask = { next: safeNext(q.get('next')), email: q.get('email') ?? '', error: ERRORS[q.get('error') ?? ''] ?? null };
    load().then((f) => {
      setForms(f); setAsked(ask); setOn(path); setForm(wanted); setTeam(isTeamPath(ask.next));
      const left = new URLSearchParams(window.location.search);
      for (const k of ['account', 'next', 'email', 'error']) left.delete(k);
      window.history.replaceState(null, '', `${window.location.pathname}${left.size ? `?${left}` : ''}${window.location.hash}`);
    }, () => {});
  }, [query, path]);

  // signed up: they confirm by email in another tab, so look again when they come back to this one
  useEffect(() => {
    if (!newcomer || signedIn) return;
    const look = () => { if (!document.hidden) router.refresh(); };
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, [newcomer, signedIn, router]);

  const open = useCallback((e: MouseEvent, which: AccountForm = 'login', email = '') => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab: the address opens it there
    e.preventDefault();
    const { href } = e.currentTarget as HTMLAnchorElement;
    setOn(path);
    setAsked({ email });
    setTeam(false);
    setForm(which);
    load().then(setForms, () => window.location.assign(href)); // couldn't fetch it: try from the start
  }, [path]);
  const frame = useMemo(() => ({
    go: (to: AccountForm) => { setAsked((a) => ({ ...a, error: null })); setTeam(true); setForm(to); }, close: () => setForm(null), sent: setNewcomer,
    stay: !asked.next || asked.next === path, booking: path === '/book' && !asked.email,
  }), [path, asked]);
  const page = useMemo(() => ({ open, newcomer }), [open, newcomer]);
  const paused = closed && !team && form !== 'forgot';

  return (
    <Popup.Provider value={page}>
      {children}
      {shown && (
        <dialog ref={dialog} className="vauth vauth-pop" aria-label={t(paused ? 'Sign-in is paused' : TITLES[form], locale)} onClose={frame.close}
          onMouseDown={(e) => { if (e.target === e.currentTarget) frame.close(); }}>
          <div className="vauth-pop__in" key={paused ? 'paused' : form} tabIndex={-1} autoFocus>
            <div className="vauth__prefs vauth-pop__prefs"><LangToggle currentLocale={locale} className="vauth__lang" /><ThemeToggle /></div>
            <button type="button" className="vauth-pop__x" aria-label={t('Close', locale)} onClick={frame.close}><Icon name="xmark" size={18} /></button>
            <AuthFrame.Provider value={frame}>
              {paused ? <forms.PausedPanel closed={closed} notice={asked.error} onBook={path === '/book' ? frame.close : undefined} onTeam={() => { setTeam(true); setForm('login'); }} locale={locale} />
                : form === 'signup' && !closed ? <forms.SignupForm next={next} prefillEmail={asked.email} notice={asked.error} locale={locale} />
                : form === 'forgot' ? <forms.ForgotForm notice={asked.error} locale={locale} />
                  : <forms.LoginForm next={next} notice={asked.error} team={!!closed} locale={locale} />}
            </AuthFrame.Provider>
          </div>
        </dialog>
      )}
    </Popup.Provider>
  );
}

/** The sign-in button in the booking bar. */
export function SignInButton({ href = signInPath(), locale }: { href?: string; locale: string }) {
  const { open } = useAuthPopup();
  return <a className="vbook__login" href={href} aria-label={t('Sign in', locale)} onClick={open}><Icon name="user" size={18} /><span>{t('Sign in', locale)}</span></a>;
}
