'use client';
import { timeAgo } from '@/lib/i18n/local-date';
import { useActionState, useCallback, useEffect, useState, useTransition } from 'react';
import { usePathname } from 'next/navigation';
import { changeEmail, connectGoogle, disconnectGoogle, listDevices, signOutDevice, signOutOtherDevices, type Device } from '@/app/account/security-actions';
import { signOut } from '@/app/admin/actions';
import { GoogleMark } from '@/components/auth/google-mark';
import { PasswordInput } from '@/components/auth/password-input';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import type { CameBack, SignInMethods } from '@/lib/account/sign-in-methods';
import { t } from '@/lib/i18n/translations';
import { ChangePassword } from './change-password';

type Note = { bad?: true; text: string } | null;
const CAME_BACK: Record<CameBack, NonNullable<Note>> = {
  google: { text: 'Google is connected. You can sign in with it from now on.' },
  'google-taken': { bad: true, text: 'That Google account already belongs to another Vero account.' },
  'google-failed': { bad: true, text: 'Google could not be connected. Please try again.' },
  email: { text: 'Your email is changed. Use the new one to sign in.' },
  'email-half': { text: 'One more step: open the link we sent to your other email too.' },
  'email-failed': { bad: true, text: 'That link has expired or was already used. Ask for a new one.' },
  password: { text: "Change your password here. If you don't know your current one, sign out and use Forgot password." },
};
const FAILED = { error: 'Something went wrong. Please try again.' };

function ago(iso: string, locale: string): string {
  const minutes = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (minutes < 5) return t('Used just now', locale);
  return `${t('Last used', locale)}: ${timeAgo(minutes, locale)}`;
}

/** How someone gets in (password, email, Google) and where they are signed in. */
export function AccountSecurity({ email, ways, reload, cameBack, locale }: {
  email: string | null;
  /** null while it loads */
  ways: SignInMethods | null; reload: () => Promise<void>;
  cameBack: CameBack | null; locale: string;
}) {
  const [devices, setDevices] = useState<Device[] | null | undefined>(undefined); // null: the database can't tell
  const [note, setNote] = useState<Note>(cameBack && CAME_BACK[cameBack]);
  const [editing, setEditing] = useState<'password' | 'email' | null>(null);
  const [busy, start] = useTransition();
  const [ask, dialog] = useConfirm();
  const path = usePathname();

  const look = useCallback(() => listDevices().then(setDevices, () => setDevices(null)), []);
  useEffect(() => { look(); }, [look]);

  const run = (what: () => Promise<{ ok: true } | { error: string }>, text: string, after: () => Promise<void>) => start(async () => {
    setNote(null);
    const res = await what().catch(() => FAILED);
    if ('error' in res) { setNote({ bad: true, text: res.error }); return; }
    setNote({ text });
    await after();
  });
  const connect = () => start(async () => {
    setNote(null);
    const res = await connectGoogle(path).catch(() => FAILED);
    if ('error' in res) setNote({ bad: true, text: res.error });
    else window.location.assign(res.url);
  });
  const disconnect = async () => {
    if (await ask({ message: t('Disconnect Google? You will sign in with your email and password.', locale), confirmLabel: 'Disconnect', cancelLabel: 'Cancel' })) run(disconnectGoogle, 'Google is disconnected.', reload);
  };
  const outElsewhere = () => run(signOutOtherDevices, 'You are signed out everywhere else.', look);
  const edit = (what: 'password' | 'email') => { setNote(null); setEditing(editing === what ? null : what); };
  const saved = (text: string) => { setEditing(null); setNote({ text }); reload(); look(); };
  const others = devices?.filter((d) => !d.current).length ?? 0;

  return (
    <>
      {dialog}
      {note && <p className={`vacc__note${note.bad ? ' is-bad' : ''}`} role="status">{t(note.text, locale)}</p>}

      <section className="vacc-set">
        <h3>{t('Signing in', locale)}</h3>
        <div className="vacc-row">
          <span className="vacc-row__ic"><Icon name="lock" size={20} /></span>
          <p><b>{t('Password', locale)}</b><small>{t(!ways ? 'Checking…' : ways.password ? 'Change it if someone else may know it.' : 'Add one to also sign in with your email.', locale)}</small></p>
          {ways && <button type="button" className="vacc-btn" aria-expanded={editing === 'password'} onClick={() => edit('password')}>{t(editing === 'password' ? 'Cancel' : ways.password ? 'Change password' : 'Add a password', locale)}</button>}
          {ways && editing === 'password' && (
            <div className="vacc-row__more">
              <ChangePassword hasPassword={ways.password} email={email} locale={locale}
                onDone={() => saved(ways.password ? 'Your password is changed. Your other devices are signed out.' : 'Your password is added. Google still works too.')} />
            </div>
          )}
        </div>
        <div className="vacc-row">
          <span className="vacc-row__ic"><Icon name="mail" size={20} /></span>
          <p><b>{t('Email', locale)}</b><small>{email}</small></p>
          {ways?.password && <button type="button" className="vacc-btn" aria-expanded={editing === 'email'} onClick={() => edit('email')}>{t(editing === 'email' ? 'Cancel' : 'Change email', locale)}</button>}
          {ways?.password && editing === 'email' && <div className="vacc-row__more"><ChangeEmail locale={locale} onDone={() => saved('We sent a link to your new email, and maybe to your old one. Your email changes once you open it.')} /></div>}
        </div>
        <div className="vacc-row">
          <span className="vacc-row__ic"><GoogleMark /></span>
          <p><b>Google</b><small>{!ways ? t('Checking…', locale) : ways.google ? `${t('Connected', locale)}: ${ways.google}` : t('Connect it to sign in with one tap.', locale)}</small></p>
          {ways && !ways.google && <button type="button" className="vacc-btn" disabled={busy} onClick={connect}>{t('Connect', locale)}</button>}
          {ways?.google && ways.canDisconnect && <button type="button" className="vacc-btn" disabled={busy} onClick={disconnect}>{t('Disconnect', locale)}</button>}
        </div>
      </section>

      <section className="vacc-set">
        <h3>{t('Your devices', locale)}</h3>
        <p className="vacc-set__text">{t("You are signed in on these. Sign out any you don't know, then change your password.", locale)}</p>
        {devices === undefined && <div className="vacc-wait" role="status" aria-label={t('Checking…', locale)}><i /></div>}
        {devices?.map((d) => (
          <div className="vacc-row" key={d.id}>
            <span className="vacc-row__ic"><Icon name={d.phone ? 'mobile' : 'laptop'} size={21} /></span>
            <p><b>{[d.browser, d.system].filter(Boolean).join(` ${t('on', locale)} `) || t('Unknown device', locale)}</b>
              <small>{d.current ? <em className="vacc-here">{t('This device', locale)}</em> : ago(d.lastUsed, locale)}</small></p>
            {d.current ? <form action={signOut}><button type="submit" className="vacc-btn">{t('Sign out', locale)}</button></form>
              : <button type="button" className="vacc-btn" disabled={busy} onClick={() => run(() => signOutDevice(d.id), 'That device is signed out.', look)}>{t('Sign out', locale)}</button>}
          </div>
        ))}
        {(devices === null || others > 1) && <button type="button" className="vacc-btn vacc-btn--bad vacc-all" disabled={busy} onClick={outElsewhere}><Icon name="logout" size={18} />{t('Sign out of all other devices', locale)}</button>}
      </section>
    </>
  );
}

function ChangeEmail({ onDone, locale }: { onDone: () => void; locale: string }) {
  const [state, action, saving] = useActionState(changeEmail, undefined);
  const [email, setEmail] = useState('');
  const [current, setCurrent] = useState('');
  const done = state && 'ok' in state;
  useEffect(() => { if (done) onDone(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps -- once, when it is sent
  return (
    <form action={action} className="vacc-pw">
      <div className="vacc-two">
        <div className="vacc-field">
          <label htmlFor="acc-email">{t('New email', locale)}</label>
          <input id="acc-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="vacc-field">
          <label htmlFor="acc-email-pw">{t('Current password', locale)}</label>
          <PasswordInput id="acc-email-pw" name="current" autoComplete="current-password" value={current} onChange={setCurrent} required />
        </div>
      </div>
      {state && 'error' in state && <p className="vacc__note is-bad" role="alert">{t(state.error, locale)}</p>}
      <button className="vacc-btn vacc-btn--main" type="submit" disabled={saving || !email.includes('@') || !current}>{t(saving ? 'Sending…' : 'Send the link', locale)}</button>
    </form>
  );
}
