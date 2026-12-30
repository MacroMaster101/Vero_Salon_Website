'use client';
import { useActionState, useState, startTransition, type ReactNode } from 'react';
import { Field, SubmitButton, TextArea, TextInput, Toast } from '@/components/admin/form-kit';
import { FormModal } from '@/components/admin/form-modal';
import { siteNoticeText } from '@/components/site/site-notice';
import { Icon, type IconName } from '@/components/ui/icon';
import { PhoneInput } from '@/components/ui/phone-input';
import { useT } from '@/lib/i18n/locale-context';
import { bookingOpen, customerAccessOpen, DEFAULT_SETTINGS, MESSAGE_MAX, type BookingMode, type SiteSettings } from '@/lib/settings/schema';
import { saveSettings, setMaintenance } from './actions';

const MODES: { value: BookingMode; label: string; icon: IconName; text: string }[] = [
  { value: 'open', label: 'Open', icon: 'check', text: 'Anyone can pick a service, a stylist and a time.' },
  { value: 'soon', label: 'Opens soon', icon: 'clock', text: 'The booking page says it opens soon, with WhatsApp and call buttons.' },
  { value: 'paused', label: 'Paused', icon: 'ban', text: 'The booking page and a strip on every page show your message.' },
];
const KEYS = [
  ['email', 'mail', 'Emails to customers and the salon'],
  ['whatsapp', 'chat', 'WhatsApp alerts to the salon'],
  ['holidays', 'sun', 'Holiday sync from Google'],
] as const;

function Card({ icon, title, side, on, tall, children }: { icon: IconName; title: string; side?: ReactNode; on?: boolean; tall?: boolean; children: ReactNode }) {
  const tr = useT();
  return (
    <section className={`acard wset__card${on ? ' is-on' : ''}${tall ? ' wset__card--tall' : ''}`}>
      <header><span className="wset__ic" aria-hidden="true"><Icon name={icon} size={20} /></span><h2>{tr(title)}</h2>{side}</header>
      {children}
    </section>
  );
}
function Toggle({ name, label, on, set }: { name: string; label: string; on: boolean; set: (v: boolean) => void }) {
  const tr = useT();
  return <label className="aswitch wset__switch"><input type="checkbox" role="switch" name={name} aria-label={tr(label)} checked={on} onChange={(e) => set(e.target.checked)} /><span className="track" /></label>;
}

export function SettingsForm({ settings, alerts, keys }: {
  settings: SiteSettings; alerts: { email: string; whatsapp: string };
  /** which outside services have their key */ keys: Record<'email' | 'whatsapp' | 'holidays', boolean>;
}) {
  const tr = useT();
  const start = { ...settings, alertEmail: alerts.email, alertPhone: alerts.whatsapp };
  const [now, setNow] = useState(start);
  const [saved, setSaved] = useState(start);
  const set = (part: Partial<typeof start>) => setNow((v) => ({ ...v, ...part }));
  const changed = JSON.stringify(now) !== JSON.stringify(saved);
  const [state, save, pending] = useActionState(async (_: unknown, { fd, sent }: { fd: FormData; sent: typeof start }) => {
    const res = await saveSettings(fd);
    if ('ok' in res) setSaved(sent);
    return { res, at: Date.now() };
  }, null);

  const strip = siteNoticeText(now);
  const mode = MODES.find((m) => m.value === now.bookingMode)!;
  const stopped = now.maintenance && <em className="wset__tag">{tr('Paused by maintenance')}</em>;
  const can: [string, boolean][] = [
    ['Look around', true], ['Sign in', customerAccessOpen(now)], ['Book online', bookingOpen(now)],
  ];

  return (
    // onSubmit, not action=: React would empty the form after a failed save
    <form className="wset" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => save({ fd, sent: now })); }}>
      <section className="acard wset__now" aria-label={tr('What visitors see')}>
        <h2>{tr('What visitors see')}</h2>
        <ul>{can.map(([label, ok]) => <li key={label} className={ok ? 'is-ok' : undefined}><Icon name={ok ? 'check' : 'xmark'} size={15} />{tr(label)}<span className="sr-only">{tr(ok ? 'On' : 'Paused')}</span></li>)}</ul>
        <p className={strip ? 'is-strip' : undefined}>{strip ? tr(strip) : tr('No strip at the top of the site.')}</p>
      </section>

      <Card icon="lock" title="Maintenance mode" on={now.maintenance} side={<Toggle name="maintenance" label="Maintenance mode" on={now.maintenance} set={(maintenance) => set({ maintenance })} />}>
        <p>{tr('Stops customer sign-in and booking together, and signs customers out. Everyone can still look around, and the team can still sign in.')}</p>
        {now.maintenance ? (
          <Field label="Message on the strip" optional hint="Leave it blank for the usual one.">
            <TextArea name="maintenanceMessage" rows={3} maxLength={MESSAGE_MAX} value={now.maintenanceMessage} placeholder={DEFAULT_SETTINGS.maintenanceMessage} onChange={(e) => set({ maintenanceMessage: e.target.value })} />
          </Field>
        ) : <input type="hidden" name="maintenanceMessage" value={now.maintenanceMessage} />}
      </Card>

      <Card icon="user" title="Customer sign-in" on={now.customerLogin} side={<Toggle name="customerLogin" label="Customer sign-in" on={now.customerLogin} set={(customerLogin) => set({ customerLogin })} />}>
        <p>{tr(now.customerLogin ? 'Customers can sign in and make new accounts.' : 'Customers are signed out, and can’t sign in or make an account. They can still book without one, and the team can still sign in.')}</p>
        {stopped}
      </Card>

      <Card icon="calendar" title="Online booking" on={now.bookingMode === 'open'} tall>
        <div className="wset__modes" role="radiogroup" aria-label={tr('Online booking')}>
          {MODES.map((m) => (
            <label key={m.value}>
              <input type="radio" name="bookingMode" value={m.value} checked={now.bookingMode === m.value} onChange={() => set({ bookingMode: m.value })} />
              <Icon name={m.icon} size={18} /><span>{tr(m.label)}</span>
            </label>
          ))}
        </div>
        <p>{tr(mode.text)}</p>
        {now.bookingMode === 'paused' ? (
          <Field label="Message while it is paused" optional hint="Leave it blank for the usual one.">
            <TextArea name="bookingMessage" rows={3} maxLength={MESSAGE_MAX} value={now.bookingMessage} placeholder={DEFAULT_SETTINGS.bookingMessage} onChange={(e) => set({ bookingMessage: e.target.value })} />
          </Field>
        ) : <input type="hidden" name="bookingMessage" value={now.bookingMessage} />}
        {stopped}
      </Card>

      <Card icon="phone" title="Booking alerts">
        <p>{tr('Who at the salon hears about bookings. Only web developers can see these.')}</p>
        <Field label="WhatsApp number" optional hint="Gets every new, moved and cancelled booking.">
          <PhoneInput value={now.alertPhone} onChange={(alertPhone) => set({ alertPhone })} autoComplete="off" />
        </Field>
        <input type="hidden" name="alertPhone" value={now.alertPhone} />
        <Field label="Email" optional hint="Gets moved and cancelled bookings.">
          <TextInput name="alertEmail" type="email" maxLength={200} autoComplete="off" placeholder="salon@example.com" value={now.alertEmail} onChange={(e) => set({ alertEmail: e.target.value })} />
        </Field>
      </Card>

      <Card icon="link" title="Connected services">
        <ul className="wset__keys">
          {KEYS.map(([id, icon, label]) => <li key={id} className={keys[id] ? 'is-ok' : undefined}><Icon name={icon} size={18} /><span>{tr(label)}</span><b>{tr(keys[id] ? 'Connected' : 'Not connected')}</b></li>)}
        </ul>
        <p>{tr('Their keys work like passwords, so they are kept with the hosting (Vercel) and are never shown or changed here.')}</p>
      </Card>

      {changed && (
        <div className="wset__bar">
          <p>{tr('You have changes that are not saved.')}</p>
          <button type="button" className="btn btn--ghost" disabled={pending} onClick={() => setNow(saved)}>{tr('Undo')}</button>
          <SubmitButton pending={pending}>Save settings</SubmitButton>
        </div>
      )}
      {state && <Toast key={state.at} message={tr('error' in state.res ? state.res.error : 'Settings saved.')} bad={'error' in state.res} />}
    </form>
  );
}

/** One-tap switch for the Control room header. */
// Uses the in-page popup, not window.confirm (embedded browsers can block that).
export function MaintenanceButton({ on }: { on: boolean }) {
  const tr = useT();
  return (
    <FormModal
      trigger={{ label: on ? 'Maintenance on' : 'Maintenance', icon: 'lock', variant: on ? 'primary' : 'soft' }}
      title={on ? 'Turn maintenance off?' : 'Turn maintenance on?'}
      icon="lock"
      action={setMaintenance}
      submitLabel={on ? 'Turn off' : 'Turn on'}
      pendingLabel="Saving…"
      okToast={on ? 'Maintenance is off.' : 'Maintenance is on.'}
    >
      <input type="hidden" name="on" value={on ? '0' : '1'} />
      <p className="ahint">
        {tr(on
          ? 'The notice strip goes away, and customer sign-in and online booking open again (unless you switched them off in Web settings).'
          : 'Everyone sees a notice strip at the top of the site. Customers are signed out, and customer sign-in and online booking pause. The team can still sign in.')}
      </p>
    </FormModal>
  );
}
