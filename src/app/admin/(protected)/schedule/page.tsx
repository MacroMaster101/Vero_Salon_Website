import { requireRole } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { deskFilter } from '@/lib/booking-rows';
import { ScheduleList, type SchedRow } from './schedule-list';
import { AdminTitle, AdminEmpty } from '@/components/admin/admin-title';
import { getLocale } from '@/app/locale-action';
import { clockText, dateText, nightLabel, visitDay, visitTime } from '@/lib/visit-time';
import { t } from '@/lib/i18n/translations';


export default async function SchedulePage() {
  const profile = await requireRole(['receptionist'], '/admin/schedule');
  const locale = await getLocale();
  const sb = await createClient();
  // From the start of today forward, and yesterday's that are still open. Without a filter this fetched EVERY booking
  // ever: PostgREST caps the response (default 1000 rows) AFTER sorting, so once
  // the salon passed 1000 lifetime bookings the page silently showed the 1000
  // OLDEST and hid every upcoming one — the rows this screen exists to show.
  const { data } = await sb.from('bookings')
    .select('id, reference, starts_at, customer_name, status')
    .or(deskFilter(new Date()))
    .order('starts_at', { ascending: true });

  const rows: SchedRow[] = ((data ?? []) as Array<{ id: string; reference: string; starts_at: string; customer_name: string; status: string }>).map((b) => {
    // "2:30 PM", or "රෑ 12:00" with the word first: the number goes on top
    const words = clockText(b.starts_at, locale).split(' ');
    const timeLabel = words.find((w) => /\d/.test(w)) ?? '', ampm = words.find((w) => !/\d/.test(w)) ?? '';
    return { id: b.id, reference: b.reference, whenLabel: nightLabel(dateText(visitDay(b.starts_at), locale, { weekday: 'short', day: 'numeric', month: 'short' }), visitTime(b.starts_at), locale), timeLabel, ampm, customer: b.customer_name, status: b.status };
  });

  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="calendar" eyebrow="Overview" title="Schedule" />
      </div>
      <p className="step__hint" style={{ marginBottom: '0.875rem' }}>{t('All salon appointments.', locale)}</p>
      {rows.length === 0 ? <AdminEmpty icon="calendar" title="No bookings.">{t('New bookings will show up here as they come in.', locale)}</AdminEmpty> : <ScheduleList rows={rows} canDelete={profile.role !== 'receptionist'} />}
    </div>
  );
}
