import { t } from '@/lib/i18n/translations';
import { holidayName } from '@/lib/i18n/holiday-name';
import { clockText, dateText } from '@/lib/visit-time';
import { getLocale } from '@/app/locale-action';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { getStylists } from '@/lib/queries';
import type { Holiday, BlockedSlot } from '@/lib/supabase/types';
import { HolidayForms } from '@/components/admin/holiday-form';
import { BlockForm } from '@/components/admin/block-form';
import { DeleteForm } from '@/components/admin/form-kit';
import { LoadError } from '@/components/admin/load-error';
import { deleteHoliday } from '@/app/admin/(protected)/holidays/holiday-actions';
import { deleteBlock } from '@/app/admin/(protected)/blocked-slots/block-actions';
import { salonDayKey } from '@/lib/booking-rows';
import { Icon } from '@/components/ui/icon';
import { AdminTitle, AdminEmpty } from '@/components/admin/admin-title';

const TZ = 'Asia/Colombo';
const ymdFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });

function holidayParts(ymd: string, locale: string) {
  const at = `${ymd}T06:00:00Z`; // the same day in Sri Lanka
  return { day: String(Number(ymd.slice(8))), mon: dateText(at, locale, { month: 'short' }), full: dateText(at, locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) };
}

type BlockRow = BlockedSlot & { stylists: { name: string } | null };

export default async function OwnerTimeOffPage() {
  const locale = await getLocale();
  await requireRole(['owner'], '/owner/time-off');
  const sb = await createClient();
  // Salon-local "today" — toISOString() is UTC (5:30 behind Colombo) and would
  // drop today's holiday from the list between midnight and 5:30 AM.
  const today = salonDayKey(new Date());
  const [{ data: holidayData, error: holidayErr }, { data: blockData, error: blockErr }, stylists] = await Promise.all([
    sb.from('holidays').select('*').gte('date', today).order('date'),
    sb.from('blocked_slots').select('*, stylists(name)').gt('ends_at', new Date().toISOString()).order('starts_at'),
    getStylists(),
  ]);
  const holidays = (holidayData ?? []) as Holiday[];
  const blocks = (blockData ?? []) as unknown as BlockRow[];

  return (
    <div className="apage">
      <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> {t('Home', locale)}</Link>
      <div className="ahead"><AdminTitle icon="ban" eyebrow="Schedule" title="Days off & blocks" /></div>
      <p className="lead apage__lead">{t('Close whole days (holidays) or block part of a day for one stylist or the whole shop.', locale)}</p>

      <section className="asec">
        <div className="asec-head">
          <h2 className="asec-title">{t('Closed days', locale)}{!holidayErr && <span className="asec-count">{holidays.length}</span>}</h2>
          <HolidayForms fab={false} />
        </div>
        <LoadError what="holidays" error={holidayErr} />
        {holidayErr ? null : holidays.length === 0 ? (
          <AdminEmpty icon="sun" title="No holidays yet — sync from Google or add one above." />
        ) : (
          <ul className="adlist">
            {holidays.map((h) => {
              const d = holidayParts(h.date, locale);
              return (
                <li key={h.date} className="adrow">
                  <span className="adrow__date"><b>{d.day}</b><small>{d.mon}</small></span>
                  <div className="adrow__main">
                    <b className="adrow__name">{holidayName(h.name, locale)}</b>
                    <span className="adrow__meta">
                      <span>{d.full}</span>
                      <span className={`adrow__src${h.source === 'google' ? ' is-google' : ''}`}>{t(h.source === 'google' ? 'From Google' : 'Added manually', locale)}</span>
                    </span>
                  </div>
                  <DeleteForm action={deleteHoliday} id={h.date} name="date" label="Remove" iconOnly confirm="Remove this closed day?" />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="asec" style={{ marginTop: '2.25rem' }}>
        <div className="asec-head">
          <h2 className="asec-title">{t('Blocked times', locale)}{!blockErr && <span className="asec-count">{blocks.length}</span>}</h2>
          <BlockForm stylists={stylists} fab={false} />
        </div>
        <LoadError what="blocked slots" error={blockErr} />
        {blockErr ? null : blocks.length === 0 ? (
          <AdminEmpty icon="ban" title="No upcoming blocks.">{t('Use Add block to close off time for a stylist or the whole salon.', locale)}</AdminEmpty>
        ) : (
          <ul className="adlist">
            {blocks.map((b) => {
              const start = new Date(b.starts_at); const end = new Date(b.ends_at);
              const sameDay = ymdFmt.format(start) === ymdFmt.format(end);
              return (
                <li key={b.id} className="adrow">
                  <span className="adrow__date"><b>{dateText(start, locale, { day: 'numeric' })}</b><small>{dateText(start, locale, { month: 'short' })}</small></span>
                  <div className="adrow__main">
                    <b className="adrow__name">{b.stylists?.name ?? t('Whole salon', locale)}</b>
                    <span className="adrow__meta">
                      <span>{dateText(start, locale, { weekday: 'long' })}</span>
                      <span>{clockText(start, locale)} – {sameDay ? clockText(end, locale) : `${dateText(end, locale, { day: 'numeric' })} ${dateText(end, locale, { month: 'short' })}, ${clockText(end, locale)}`}</span>
                      {b.reason && <span>{b.reason}</span>}
                    </span>
                  </div>
                  <DeleteForm action={deleteBlock} id={b.id} label="Remove" iconOnly confirm="Remove this block?" />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
