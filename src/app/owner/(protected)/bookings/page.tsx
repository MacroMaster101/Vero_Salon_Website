import { t } from '@/lib/i18n/translations';
import { getLocale } from '@/app/locale-action';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { deskFilter, splitTodayUpcoming, type BookingJoinRow } from '@/lib/booking-rows';
import { BookingsTable } from '@/components/admin/bookings-table';
import { Icon } from '@/components/ui/icon';
import { LoadError } from '@/components/admin/load-error';
import { AdminTitle, AdminEmpty } from '@/components/admin/admin-title';

export default async function OwnerBookingsPage() {
  const locale = await getLocale();
  await requireRole(['owner'], '/owner/bookings');
  const sb = await createClient();
  const { data, error } = await sb
    .from('bookings')
    .select('*, services(name), stylists(name)')
    .or(deskFilter(new Date()))
    .order('starts_at', { ascending: true });
  const { open, today, upcoming } = splitTodayUpcoming((data ?? []) as unknown as BookingJoinRow[], new Date(), locale);

  return (
    <div className="apage">
      <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> Home</Link>
      <div className="ahead"><AdminTitle icon="calendar" eyebrow="Today" title="Bookings" /></div>
      <p className="lead apage__lead">{t("Tap a booking's buttons to mark it done, a no-show, or cancelled.", locale)}</p>
      <LoadError what="bookings" error={error} />
      {!error && open.length === 0 && today.length === 0 && upcoming.length === 0 && (
        <AdminEmpty icon="calendar" title="No bookings yet">New bookings for today and the days ahead will show up here.</AdminEmpty>
      )}
      {open.length > 0 && (
        <section className="asec">
          <h2 className="asec-title">{t('Yesterday, not finished', locale)}<span className="asec-count">{open.length}</span></h2>
          <BookingsTable bookings={open} />
        </section>
      )}
      {today.length > 0 && (
        <section className="asec">
          <h2 className="asec-title">{t('Today', locale)}<span className="asec-count">{today.length}</span></h2>
          <BookingsTable bookings={today} />
        </section>
      )}
      {upcoming.length > 0 && (
        <section className="asec" style={{ marginTop: '2rem' }}>
          <h2 className="asec-title">{t('Coming up', locale)}<span className="asec-count">{upcoming.length}</span></h2>
          <BookingsTable bookings={upcoming} />
        </section>
      )}
    </div>
  );
}
