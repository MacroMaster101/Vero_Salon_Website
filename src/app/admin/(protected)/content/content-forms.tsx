'use client';
import { BLOCK_BOXES, type BlockKey } from '@/lib/content/blocks';
import { Select, type SelectOption } from '@/components/admin/select';
import type { ReactNode } from 'react';
import { saveBlock } from './actions';
import { saveHours } from './hours-actions';
import { Field, TextInput, TextArea, Switch } from '@/components/admin/form-kit';
import { FormModal, type ActionResult } from '@/components/admin/form-modal';
import { Icon, type IconName } from '@/components/ui/icon';
import type { StoryContent, HeroContent, StatsContent, ContactContent } from '@/lib/content/blocks';
import type { BusinessHour } from '@/lib/supabase/types';
import { minutesToLabel } from '@/lib/format';
import { breakInterval, type DayHours } from '@/lib/availability';
import { Cup, shortTime } from '@/components/booking/off-time';
import { useLocale, useT } from '@/lib/i18n/locale-context';

/**
 * One homepage section: a preview of what's live now, and an Edit button that
 * opens the fields in a popup.
 */
function SectionCard({ icon, title, where, preview, action, blockKey, wide, children }: {
  icon: IconName;
  title: string;
  where: string;
  preview: ReactNode;
  action?: (fd: FormData) => Promise<ActionResult>;
  blockKey?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const tr = useT();
  return (
    <section className="acsec">
      <header className="acsec__head">
        <span className="acsec__icon" aria-hidden="true"><Icon name={icon} size={18} /></span>
        <div className="acsec__titles">
          <h2>{tr(title)}</h2>
          <span>{tr(where)}</span>
        </div>
        <FormModal trigger={{ label: 'Edit', icon: 'pen' }} title={title} subtitle={where} icon={icon}
          action={action ?? saveBlock} wide={wide}>
          {blockKey && <input type="hidden" name="key" value={blockKey} />}
          {children}
        </FormModal>
      </header>
      <div className="acsec__preview">{preview}</div>
    </section>
  );
}

/** maxLength and required of a box, the same as the server checks. */
const box = (key: BlockKey, name: string) => ({ maxLength: BLOCK_BOXES[key][name]!.max, required: BLOCK_BOXES[key][name]!.required });

const Empty = ({ v }: { v: string }) => {
  const tr = useT();
  return v ? <>{v}</> : <em className="acsec__blank">{tr('Not set')}</em>;
};

export function HeroForm({ content }: { content: HeroContent }) {
  return (
    <SectionCard icon="home" title="Hero" where="Top of the homepage" blockKey="hero" wide
      preview={
        <>
          <span className="acsec__eyebrow"><Empty v={content.eyebrow} /></span>
          <p className="acsec__display">{content.line1} <em>{content.line2Em}</em> {content.line3}</p>
          <p className="acsec__text">{content.lead}</p>
        </>
      }>
      <Field label="Eyebrow" optional><TextInput name="eyebrow" {...box('hero', 'eyebrow')} defaultValue={content.eyebrow} /></Field>
      <Field required label="Display line 1"><TextInput name="line1" {...box('hero', 'line1')} defaultValue={content.line1} /></Field>
      <Field required label="Display line 2 (emphasized)"><TextInput name="line2Em" {...box('hero', 'line2Em')} defaultValue={content.line2Em} /></Field>
      <Field optional label="Display line 3"><TextInput name="line3" {...box('hero', 'line3')} defaultValue={content.line3} /></Field>
      <Field required label="Lead paragraph"><TextArea name="lead" {...box('hero', 'lead')} defaultValue={content.lead} rows={3} /></Field>
    </SectionCard>
  );
}

export function StatsForm({ content }: { content: StatsContent }) {
  const tr = useT();
  const cards = [0, 1, 2, 3].map((i) => content.cards[i] ?? { value: '', label: '' });
  return (
    <SectionCard icon="grid" title="Stats (4 cards)" where="Our story page" blockKey="stats" wide
      preview={
        <div className="acsec__stats">
          {cards.map((c, i) => (
            <span key={i}><b>{c.value || '—'}</b><small>{c.label || tr('Not set')}</small></span>
          ))}
        </div>
      }>
      <p className="ahint">{tr('Leave a pair blank to hide that card.')}</p>
      {cards.map((c, i) => (
        <div key={i} className="atwo">
          <Field label={`${tr('Value')} ${i + 1}`}><TextInput name={`value${i}`} {...box('stats', `value${i}`)} defaultValue={c.value} placeholder="12+" /></Field>
          <Field label={`${tr('Label')} ${i + 1}`}><TextInput name={`label${i}`} {...box('stats', `label${i}`)} defaultValue={c.label} /></Field>
        </div>
      ))}
    </SectionCard>
  );
}

export function StoryForm({ content }: { content: StoryContent }) {
  const tr = useT();
  return (
    <SectionCard icon="pen" title="Story section" where="About the salon" blockKey="story" wide
      preview={
        <>
          <p className="acsec__h">{content.heading}</p>
          <p className="acsec__text acsec__clamp">{content.paragraphs[0] ?? ''}</p>
          <span className="acsec__by">{content.paragraphs.length} {tr(content.paragraphs.length === 1 ? 'paragraph' : 'paragraphs')} · {content.sign}</span>
        </>
      }>
      <Field required label="Heading"><TextInput name="heading" {...box('story', 'heading')} defaultValue={content.heading} /></Field>
      <Field required label="Paragraphs" hint="Leave a blank line between paragraphs."><TextArea name="paragraphs" {...box('story', 'paragraphs')} defaultValue={content.paragraphs.join('\n\n')} rows={8} /></Field>
      <Field label="Sign-off" optional><TextInput name="sign" {...box('story', 'sign')} defaultValue={content.sign} /></Field>
    </SectionCard>
  );
}

export function ContactForm({ content }: { content: ContactContent }) {
  return (
    <SectionCard icon="pin" title="Contact & footer" where="Visit page and site footer" blockKey="contact" wide
      preview={
        <ul className="acsec__facts">
          <li><Icon name="pin" size={14} /><Empty v={content.address} /></li>
          <li><Icon name="phone" size={14} /><Empty v={[content.phonePrimary, content.phoneOther].filter(Boolean).join(' · ')} /></li>
          <li><Icon name="external" size={14} /><Empty v={content.facebookUrl} /></li>
        </ul>
      }>
      <Field required label="Address"><TextInput name="address" {...box('contact', 'address')} defaultValue={content.address} /></Field>
      <div className="atwo">
        <Field required label="Primary phone"><TextInput name="phonePrimary" {...box('contact', 'phonePrimary')} defaultValue={content.phonePrimary} /></Field>
        <Field label="Other phones" optional><TextInput name="phoneOther" {...box('contact', 'phoneOther')} defaultValue={content.phoneOther} /></Field>
      </div>
      <Field label="Map embed URL" optional hint="Google Maps → Share → Embed a map, then paste the src link."><TextInput name="mapEmbedUrl" {...box('contact', 'mapEmbedUrl')} defaultValue={content.mapEmbedUrl} /></Field>
      <Field label="Facebook URL" optional><TextInput name="facebookUrl" {...box('contact', 'facebookUrl')} defaultValue={content.facebookUrl} /></Field>
      <div className="atwo">
        <Field label="Google rating, Pasyala" optional hint="From the salon's Google listing, like 4.9. Shown with the home page reviews."><TextInput name="googleRatingPasyala" {...box('contact', 'googleRatingPasyala')} defaultValue={content.googleRatingPasyala} inputMode="decimal" /></Field>
        <Field label="Google rating, Kaleliya" optional hint="Leave blank to show just a link to its Google reviews."><TextInput name="googleRatingKaleliya" {...box('contact', 'googleRatingKaleliya')} defaultValue={content.googleRatingKaleliya} inputMode="decimal" /></Field>
      </div>
      <Field label="Footer blurb" optional><TextArea name="footerBlurb" {...box('contact', 'footerBlurb')} defaultValue={content.footerBlurb} rows={2} /></Field>
    </SectionCard>
  );
}

const DAY_LABELS: { dow: number; label: string }[] = [
  { dow: 1, label: 'Monday' }, { dow: 2, label: 'Tuesday' }, { dow: 3, label: 'Wednesday' },
  { dow: 4, label: 'Thursday' }, { dow: 5, label: 'Friday' }, { dow: 6, label: 'Saturday' },
  { dow: 0, label: 'Sunday' },
];
const TIME_OPTIONS: number[] = (() => { const o: number[] = []; for (let m = 0; m <= 1440; m += 30) o.push(m); return o; })();
const TIMES: SelectOption[] = TIME_OPTIONS.map((m) => ({ value: String(m), label: minutesToLabel(m), minute: m, icon: 'clock' }));
const noBreak: SelectOption = { value: '', label: 'No off time', icon: 'ban' };

export function HoursForm({ hours, title = 'Booking hours' }: { hours: BusinessHour[]; title?: string }) {
  const tr = useT();
  const byDow = new Map(hours.map((h) => [h.day_of_week, h]));
  const locale = useLocale();
  const today = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Colombo', weekday: 'long' }).format(new Date());
  return (
    <SectionCard icon="clock" title={title} where="Online booking calendar · Pasyala only" action={saveHours} wide
      preview={
        <ul className="hweek">
          {DAY_LABELS.map(({ dow, label }) => {
            const h: DayHours = byDow.get(dow) ?? { open_minute: 600, close_minute: 1440 };
            const br = breakInterval(h);
            const on = (from: number, to: number) => (
              <b className="hweek__on" style={{ flexGrow: to - from }}>{shortTime(from, locale)} – {shortTime(to, locale)}</b>
            );
            return (
              <li key={dow} className={label === today ? 'is-today' : undefined}>
                <span>{tr(label)}</span>
                <div className="hweek__bar">
                  {h.is_closed ? <b className="hweek__off">{tr('Closed')}</b> : br ? (
                    <>
                      {on(h.open_minute, br.startMin)}
                      <b className="hweek__off" style={{ flexGrow: br.endMin - br.startMin }}><Cup />{tr('Off')}<span>{shortTime(br.startMin, locale)} – {shortTime(br.endMin, locale)}</span></b>
                      {on(br.endMin, h.close_minute)}
                    </>
                  ) : on(h.open_minute, h.close_minute)}
                </div>
              </li>
            );
          })}
        </ul>
      }>
      {DAY_LABELS.map(({ dow, label }) => {
        const h = byDow.get(dow);
        return (
          <div key={dow} className="ahours-row">
            <span className="ahours-row__day">{tr(label)}</span>
            <Select name={`open_${dow}`} label={`${tr(label)} ${tr('opens')}`} defaultValue={h?.open_minute ?? 600} options={TIMES} />
            <Select name={`close_${dow}`} label={`${tr(label)} ${tr('closes')}`} defaultValue={h?.close_minute ?? 1440} options={TIMES} />
            <Switch name={`closed_${dow}`} label="Closed" defaultChecked={h?.is_closed ?? false} />
            <span className="ahours-row__brk"><Cup size={16} />{tr('Off time')}</span>
            <Select name={`break_start_${dow}`} label={`${tr(label)} ${tr('off time starts')}`} defaultValue={h?.break_start_minute} options={[noBreak, ...TIMES]} />
            <Select name={`break_end_${dow}`} label={`${tr(label)} ${tr('off time ends')}`} defaultValue={h?.break_end_minute} options={[noBreak, ...TIMES]} />
          </div>
        );
      })}
    </SectionCard>
  );
}
