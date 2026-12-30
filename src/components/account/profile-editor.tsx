'use client';
import { useRef, useState, useTransition } from 'react';
import { pickFace, removeAvatar, updateAvatarChoice, updateProfileDetails, uploadAvatar } from '@/app/account/avatar-actions';
import { Icon } from '@/components/ui/icon';
import { PhoneInput } from '@/components/ui/phone-input';
import { dicebearUrl, getAvatarInfo, type UserMetadata } from '@/lib/avatar';
import { t } from '@/lib/i18n/translations';
import { FACE_SEED } from '@/lib/review-face';
import { shrinkPhoto } from '@/lib/shrink-photo';
import { AvatarImg } from './avatar-img';

const FACES = 7;
const newFaces = () => Array.from({ length: FACES }, () => Math.random().toString(36).slice(2, 10).padEnd(6, '0'));

type Note = { bad?: true; text: string } | null;

/** The picture (their own photo, their Google one, or a drawn face) and the name and number the salon uses. Pictures
 *  save as they are picked. */
export function ProfileEditor({ seed, initialName, initialPhone, userMetadata, email, locale = 'en' }: {
  seed: string; // email/name: the face someone has until they pick another
  initialName: string; initialPhone: string;
  userMetadata: UserMetadata | null | undefined;
  email: string | null;
  locale?: string;
}) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saved, setSaved] = useState({ name: initialName, phone: initialPhone });
  const [faces, setFaces] = useState(newFaces);
  const [picked, setPicked] = useState<string | null>(null); // shown at once, while it saves
  const [picture, setPicture] = useState<Note>(null);
  const [details, setDetails] = useState<Note>(null);
  const [busy, start] = useTransition();
  const [saving, startSaving] = useTransition();
  const file = useRef<HTMLInputElement>(null);

  const info = getAvatarInfo(userMetadata, seed);
  const mine = userMetadata?.dicebear_seed || seed;
  const face = picked ?? (info.choice === 'dicebear' ? mine : null);
  // a face drawn from the email is shown while it is theirs, but cannot be picked again: the address would be in it
  const keep = mine && (face === mine || FACE_SEED.test(mine)) ? [mine] : [];
  const row = [...keep, ...faces.filter((f) => f !== mine)].slice(0, FACES + 1);

  const change = (what: () => Promise<{ url: string } | { error: string }>, text = 'Your picture is saved.') => start(async () => {
    setPicture(null);
    const res = await what().catch(() => ({ error: 'Something went wrong. Please try again.' }));
    setPicked(null);
    setPicture('error' in res ? { bad: true, text: res.error } : { text });
  });
  const upload = () => {
    const photo = file.current?.files?.[0];
    if (!photo) return;
    change(async () => {
      const fd = new FormData();
      fd.set('file', await shrinkPhoto(photo));
      return uploadAvatar(fd);
    });
    if (file.current) file.current.value = ''; // the same photo can be picked again
  };
  const save = () => startSaving(async () => {
    setDetails(null);
    const res = await updateProfileDetails(name, phone).catch(() => ({ error: 'Something went wrong. Please try again.' }));
    if ('error' in res) { setDetails({ bad: true, text: res.error }); return; }
    setSaved({ name, phone });
    setDetails({ text: 'Saved.' });
  });

  return (
    <>
      <section className="vacc-pic" aria-busy={busy}>
        <AvatarImg src={face ? dicebearUrl(face) : info.src} seed={seed} className="vacc-pic__big" />
        <div className="vacc-pic__side">
          <div className="vacc-acts">
            <button type="button" className="vacc-btn vacc-btn--main" disabled={busy} onClick={() => file.current?.click()}><Icon name="image" size={18} />{t(busy ? 'Working…' : 'Upload photo', locale)}</button>
            {info.emailAvatar && info.choice !== 'email' && <button type="button" className="vacc-btn" disabled={busy} onClick={() => change(() => updateAvatarChoice('email'))}>{t('Use my Google photo', locale)}</button>}
            {info.customAvatar && info.choice !== 'custom' && <button type="button" className="vacc-btn" disabled={busy} onClick={() => change(() => updateAvatarChoice('custom'))}>{t('Use my photo', locale)}</button>}
            {info.customAvatar && <button type="button" className="vacc-btn" disabled={busy} onClick={() => change(removeAvatar, 'Your photo is deleted.')}>{t('Delete photo', locale)}</button>}
            <input ref={file} type="file" accept="image/*" hidden onChange={upload} />
          </div>
          <div className="vacc-faces__head"><b id="acc-faces">{t('Or pick a face', locale)}</b><button type="button" className="vacc-link" onClick={() => setFaces(newFaces())}><Icon name="sync" size={16} />{t('Show new faces', locale)}</button></div>
          <div className="vacc-faces" role="group" aria-labelledby="acc-faces">
            {row.map((f, i) => (
              <button key={f} type="button" disabled={busy} aria-pressed={f === face} aria-label={`${t('Face', locale)} ${i + 1}`}
                onClick={() => { if (f === face) return; setPicked(f); change(() => pickFace(f)); }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a drawing from DiceBear, nothing to resize */}
                <img src={dicebearUrl(f)} alt="" width={56} height={56} />
              </button>
            ))}
          </div>
          {picture && <p className={`vacc__note${picture.bad ? ' is-bad' : ''}`} role="status">{t(picture.text, locale)}</p>}
        </div>
      </section>

      <form className="vacc-set" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <h3>{t('Your details', locale)}</h3>
        <div className="vacc-two">
          <div className="vacc-field">
            <label htmlFor="pm-name">{t('Full name', locale)}</label>
            <input id="pm-name" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Your name', locale)} />
          </div>
          <div className="vacc-field">
            <label htmlFor="pm-phone">{t('Mobile number', locale)} <i>{t('(optional)', locale)}</i></label>
            <PhoneInput id="pm-phone" value={phone} onChange={setPhone} />
          </div>
        </div>
        <div className="vacc-field">
          <label htmlFor="pm-email">{t('Email', locale)}</label>
          <input id="pm-email" value={email ?? ''} readOnly aria-describedby="pm-email-note" />
          <small id="pm-email-note">{t('You sign in with this email. Change it in Security.', locale)}</small>
        </div>
        {details && <p className={`vacc__note${details.bad ? ' is-bad' : ''}`} role="status">{t(details.text, locale)}</p>}
        <button type="submit" className="vacc-btn vacc-btn--main" disabled={saving || (name === saved.name && phone === saved.phone)}>{t(saving ? 'Saving…' : 'Save changes', locale)}</button>
      </form>
    </>
  );
}
