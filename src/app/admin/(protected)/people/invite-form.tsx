'use client';
import { useState, useTransition } from 'react';
import { inviteStaff } from './actions';
import { useT } from '@/lib/i18n/locale-context';
import { Field, Segmented, SubmitButton } from '@/components/admin/form-kit';
import { FormModal, type ActionResult, type ModalPanel } from '@/components/admin/form-modal';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';

/** The invite page: who, where they work (for a new card), and an email or a link to send them yourself. */
function InvitePanel({ card, done, close, onStart }: { card?: string; done: (res: ActionResult) => void; close: () => void; onStart?: () => void }) {
  const tr = useT();
  const [how, setHow] = useState<'link' | 'email'>('link');
  const [error, setError] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const send = (fd: FormData) => start(async () => {
    setError('');
    onStart?.();
    const res = await inviteStaff(fd);
    if ('error' in res) setError(res.error);
    else if (res.link) setLink(res.link);
    else done(res);
  });
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { /* blocked: the link is there to select */ } };

  if (link) return (
    <div className="afm__form">
      <div className="afm__body invite">
        <p className="invite__ok"><Icon name="check" size={18} />{tr('The link is ready. Send it to them.')}</p>
        <div className="invite__link">
          <input className="ainput" readOnly value={link} aria-label={tr('Invite link')} onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="afm-soft" onClick={copy}>{copied && <Icon name="check" size={15} />}<span>{tr(copied ? 'Copied' : 'Copy')}</span></button>
        </div>
        <a className="invite__wa" target="_blank" rel="noopener noreferrer"
          href={`https://wa.me/?text=${encodeURIComponent(`${tr('You are invited to the Vero Salon team. Open this link to choose a password and make your card:')} ${link}`)}`}>
          <WhatsAppIcon size={20} />{tr('Send on WhatsApp')}
        </a>
        <p className="invite__note">{tr('It works once, and only for a short time. If it stops working, invite the same email again for a new link.')}</p>
      </div>
      <footer className="afm__foot"><button type="button" className="btn btn--primary" onClick={close}>{tr('Done')}</button></footer>
    </div>
  );
  return (
    <form className="afm__form" onSubmit={(e) => { e.preventDefault(); send(new FormData(e.currentTarget)); }}>
      <div className="afm__body invite">
        {card && <input type="hidden" name="card" value={card} />}
        <div className="invite__how" role="radiogroup" aria-label={tr('How to invite')}>
          {([['link', 'link', 'Get a link', 'Send it yourself, on WhatsApp or anywhere.'], ['email', 'mail', 'Send an email', 'We email them the link.']] as const).map(([id, icon, label, note]) => (
            <label key={id}>
              <input type="radio" name="how" value={id} checked={how === id} onChange={() => setHow(id)} />
              <Icon name={icon} size={20} /><b>{tr(label)}</b><small>{tr(note)}</small>
            </label>
          ))}
        </div>
        <Field label="Their email" required hint="They log in with this email.">
          <input type="email" name="email" maxLength={200} className="ainput" placeholder="person@email.com" required autoComplete="off" />
        </Field>
        {!card && (
          <Field label="Works at" group required>
            <Segmented name="location" defaultValue="pasyala" options={[{ value: 'pasyala', label: 'Pasyala' }, { value: 'kaleliya', label: 'Kaleliya' }, { value: 'both', label: 'Both' }]} />
          </Field>
        )}
        <p className="invite__note">{tr(card
          ? 'They choose a password, then see their own bookings and can change their photo, description, skills and tools.'
          : 'They choose a password, then add their own photo, name, description, skills and tools. Their card stays hidden until you show it.')}</p>
        {error && <p className="astatus astatus--err afm__err" role="alert">{tr(error)}</p>}
      </div>
      <footer className="afm__foot">
        <button type="button" className="btn btn--ghost" onClick={close}>{tr('Cancel')}</button>
        <SubmitButton pending={pending} pendingLabel="Inviting…">{how === 'link' ? 'Make the link' : 'Send invite'}</SubmitButton>
      </footer>
    </form>
  );
}

const noteOf = (tr: (text: string) => string) => (r: ActionResult) => ('note' in r && typeof r.note === 'string' ? tr(r.note) : tr('Done.'));

/** The Invite page of the New stylist pop-up. */
export const invitePage = {
  label: 'Invite', icon: 'mail', back: 'Fill it in myself', title: 'Invite a stylist', subtitle: 'They make their own card.',
  panel: ((done, close) => <InvitePanel done={done} close={close} />) as ModalPanel,
} as const;
/** The words after an invite, or after a form of this pop-up. */
export const useInviteToast = (saved: string) => { const tr = useT(); return (r: ActionResult) => ('note' in r ? noteOf(tr)(r) : tr(saved)); };

/** On the Accounts page. */
export function InviteStaffButton({ owner = false }: { owner?: boolean }) {
  const tr = useT();
  return (
    <FormModal trigger={{ label: 'Invite staff', icon: 'mail', variant: 'fab' }} title="Invite a staff member" icon="mail" okToast={noteOf(tr)}
      subtitle={owner ? 'For a customer who is already here, the web dev is asked first.' : undefined}
      panel={(done, close) => <InvitePanel done={done} close={close} />} />
  );
}

/** On a stylist's card: gives that person their own login, kept to this card.
 *  The page says how it went (`onSent`), and keeps this up while it is `onBusy`: once they have a login, the button is gone. */
export function InviteToCard({ card, onSent, onBusy }: { card: { id: string; name: string }; onSent: (note: string) => void; onBusy: (busy: boolean) => void }) {
  const [idle] = useState(() => () => onBusy(false));
  return (
    <FormModal trigger={{ label: 'Invite to log in', icon: 'mail' }} title="Invite to log in" icon="mail" subtitle={card.name} okToast={() => ''} onClose={idle}
      panel={(done, close) => <InvitePanel card={card.id} close={close} onStart={() => onBusy(true)}
        done={(res) => { onSent('note' in res && typeof res.note === 'string' ? res.note : 'Done.'); done(res); }} />} />
  );
}
