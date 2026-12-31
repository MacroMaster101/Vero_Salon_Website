'use client';
import { LIMITS } from '@/lib/admin/form-limits';
import { useState, type ReactNode } from 'react';
import { ChipPicker } from '@/components/admin/chip-picker';
import { useWebDev } from '@/components/admin/use-web-dev';
import { Segmented, Switch } from '@/components/admin/form-kit';
import { SmallPhotoNote, UploadGuard, useImageUpload } from '@/components/admin/image-field';
import { ToolArt } from '@/components/site/splash-tools';
import { Icon } from '@/components/ui/icon';
import { ABOUT_MAX, ABOUT_SI_MAX, MOST_TAGS } from '@/lib/admin/stylist-schema';
import { useLocale, useT } from '@/lib/i18n/locale-context';
import { CARD_TOOLS, MAX_TOOLS, stylistAvatarSrc, stylistTools } from '@/lib/stylist-card';
import type { Stylist } from '@/lib/supabase/types';

const ROLES = ['Gents Stylist', 'Ladies Stylist', 'Barber', 'Beauty Therapist'];
const BEST_AT = ['Cuts', 'Fades', 'Beard', 'Colour', 'Cut & style', 'Blow-dry', 'Hair Treatment', 'Facials', 'Make-up', 'Nails', 'Bridal'];
const STEPS = ['Person', 'Skills', 'Description'];
type Lang = 'en' | 'si';

/** A question of the form; `step` is the tab it is under on a phone. */
function Part({ step, title, note, required, children, side }: { step: number; title: string; note?: string; required?: boolean; children: ReactNode; side?: ReactNode }) {
  const tr = useT();
  return (
    <section className="sform__part" data-step={step}>
      <div className="sform__q"><h3>{tr(title)}{required && <span className="areq" aria-hidden="true" />}</h3>{note && <small>{tr(note)}</small>}{side}</div>
      {children}
    </section>
  );
}

/**
 * Everything about one stylist, beside their card as the site will show it.
 * On a phone the questions are under tabs. `mine`: a stylist's own card (staff/card),
 * without what the owner decides; it is what goes in place of the photo buttons. Styles: admin-people.css.
 */
export function StylistFields({ s, team, mine }: { s?: Stylist; /** everyone, for the answers already in use */ team: Pick<Stylist, 'role' | 'tags'>[]; mine?: ReactNode }) {
  const tr = useT();
  const dev = useWebDev();
  const [step, setStep] = useState(mine ? 1 : 0);
  const [name, setName] = useState(s?.name ?? '');
  const [role, setRole] = useState(s?.role ? [s.role] : []);
  const [tags, setTags] = useState(s?.tags ?? []);
  const [picked, setPicked] = useState(s?.tools ?? []); // empty: by their work
  const [lang, setLang] = useState<Lang>(useLocale() === 'si' ? 'si' : 'en');
  const [about, setAbout] = useState({ en: s?.about ?? '', si: s?.about_si ?? '' });
  const photo = useImageUpload(s?.avatar_url);
  // on their own card these two change in the profile window
  const shown = mine && s ? { name: s.name, photo: s.avatar_url } : { name, photo: photo.url };

  const tools = stylistTools({ role: role[0] ?? '', tags, tools: picked });
  // a fourth one takes the place of the first
  const toggleTool = (id: string) => setPicked(tools.includes(id) ? tools.filter((x) => x !== id) : [...tools, id].slice(-MAX_TOOLS));
  const text = (lang === 'si' && about.si) || about.en;

  return (
    // a field that needs an answer may be under another tab: bring it up
    <div className="sform" data-step={step} onInvalidCapture={(e) => { const at = (e.target as HTMLElement).closest<HTMLElement>('[data-step]:not(.sform)')?.dataset.step; if (at) setStep(Number(at)); }}>
      <aside className="sform__card">
        <div className="sform__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={stylistAvatarSrc({ slug: s?.slug ?? '', name: shown.name || 'Vero', avatar_url: shown.photo })} alt="" />
          {photo.pending && <span className="aimg__busy" aria-hidden="true" />}
          {!mine && <div className="sform__photo-btns">
            <label className="sform__upload"><Icon name="image" size={16} /><span>{tr(photo.pending ? 'Uploading…' : photo.url ? 'Replace photo' : 'Upload photo')}</span><input {...photo.input} /></label>
            {photo.url && <button type="button" onClick={photo.clear} aria-label={tr('Remove photo')} title={tr('Remove photo')}><Icon name="trash" size={16} /></button>}
          </div>}
        </div>
        <div className="sform__look" aria-hidden="true">
          <b>{shown.name || tr('Name')}</b>
          <span>{role[0] ? tr(role[0]) : tr(mine ? 'Stylist' : 'Role')}</span>
          <div className="sform__drawn">{tools.map((id) => <ToolArt key={id} id={id} />)}</div>
          {text && <p>{text}</p>}
          {tags.length > 0 && <strong>{tags.map((x) => tr(x)).join(', ')}</strong>}
        </div>
      </aside>

      <div className="sform__tabs" role="group" aria-label={tr('Parts of the form')}>
        {STEPS.map((x, i) => (mine && i === 0 ? null : <button key={x} type="button" aria-pressed={step === i} onClick={() => setStep(i)}>{tr(x)}</button>))}
      </div>

      <div className="sform__main">
        <input type="hidden" name="tools" value={picked.join(',')} />
        <input type="hidden" name="had_card" value={s?.about || s?.about_si || s?.tools?.length ? '1' : ''} />
        {!mine && <>
          <input type="hidden" name="avatar_url" value={photo.url} />
          <input type="hidden" name="had_avatar" value={s?.avatar_url ?? ''} />
          <input type="hidden" name="had_location" value={s?.location ?? 'pasyala'} />
          {photo.pending && <UploadGuard />}
          {photo.small && <SmallPhotoNote />}
          {photo.error && <p className="astatus astatus--err">{photo.error}</p>}

          <Part step={0} title="Name" required><input className="ainput" name="name" aria-label={tr('Name')} value={name} onChange={(e) => setName(e.target.value)} required maxLength={LIMITS.personName} placeholder={tr('e.g. Nadeesha Perera')} /></Part>
          {dev && <Part step={0} title="Slug" note={s ? 'Used in links' : 'Made from the name if blank'}><input className="ainput" name="slug" aria-label={tr('Slug')} defaultValue={s?.slug ?? ''} maxLength={LIMITS.slug} placeholder={tr('auto from name')} /></Part>}
          <Part step={0} title="Works at" required>
            <Segmented name="location" defaultValue={s?.location ?? 'pasyala'} options={[{ value: 'pasyala', label: 'Pasyala' }, { value: 'kaleliya', label: 'Kaleliya' }, { value: 'both', label: 'Both' }]} />
          </Part>
          <Part step={0} title="Role" note="Optional"><ChipPicker name="role" label="Role" max={1} options={[...ROLES, ...team.map((x) => x.role).filter(Boolean)]} value={role} onChange={setRole} /></Part>
        </>}
        <Part step={1} title="Best at" note="Optional, up to 4">
          <ChipPicker name="tags" label="Best at" max={Math.max(MOST_TAGS, s?.tags?.length ?? 0)} options={[...BEST_AT, ...team.flatMap((x) => x.tags ?? [])]} value={tags} onChange={setTags} />
        </Part>
        <Part step={1} title={mine ? 'Tools on your card' : 'Tools on their card'} note={picked.length ? 'Up to 3' : mine ? 'Picked from your work. Tap to change.' : 'Picked from their work. Tap to change.'}
          side={picked.length > 0 && <button type="button" className="sform__auto" onClick={() => setPicked([])}>{tr('Pick for me')}</button>}>
          <div className="sform__tools">
            {CARD_TOOLS.map((x) => <button key={x.id} type="button" aria-pressed={tools.includes(x.id)} onClick={() => toggleTool(x.id)}><ToolArt id={x.id} /><span>{tr(x.label)}</span></button>)}
          </div>
        </Part>
        <Part step={2} title="Description" note="Optional, one or two short sentences" side={
          <div className="sform__lang" role="group" aria-label={tr('Choose language')}>
            {(['en', 'si'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'en' ? 'English' : 'සිංහල'}{about[l] && <i aria-hidden="true" />}</button>)}
          </div>}>
          {(['en', 'si'] as const).map((l) => {
            const max = l === 'en' ? ABOUT_MAX : ABOUT_SI_MAX;
            return (
              <div className="sform__text" key={l} hidden={lang !== l}>
                <textarea className="atextarea" name={l === 'en' ? 'about' : 'about_si'} lang={l} aria-label={`${tr('Description')} (${l === 'en' ? 'English' : 'සිංහල'})`} rows={3} maxLength={max} value={about[l]} onChange={(e) => setAbout({ ...about, [l]: e.target.value })}
                  placeholder={l === 'en' ? 'Sharp fades and neat beards. Bring a photo of the look you want.' : 'පිරිසිදු ෆේඩ් සහ පිළිවෙළ රැවුල්. කැමති මෝස්තරයේ ඡායාරූපයක් රැගෙන එන්න.'} />
                <small aria-hidden="true">{about[l].length}/{max}</small>
              </div>
            );
          })}
          {lang === 'si' && !about.si && <p className="ahint">{tr('Leave it blank to show the English one to everyone.')}</p>}
        </Part>
      </div>
      {mine ? <div className="sform__mine">{mine}</div> : <div className="sform__part sform__show" data-step={2}><Switch name="is_active" label="Show on the website" defaultChecked={s?.is_active ?? true} /></div>}
    </div>
  );
}
