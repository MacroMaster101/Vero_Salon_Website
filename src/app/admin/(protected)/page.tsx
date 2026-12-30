import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { getLocale } from '@/app/locale-action';
import { t } from '@/lib/i18n/translations';
import { holidayName } from '@/lib/i18n/holiday-name';
import { getServiceNames } from '@/lib/queries';
import { deskFilter, salonDayKey, toBookingRow, type BookingJoinRow } from '@/lib/booking-rows';
import { homeGreeting, weekStrip } from '@/lib/admin/home';
import { LoadError } from '@/components/admin/load-error';
import { NextVisit, salonDate } from '@/components/admin/next-visit';
import { visitDayKey } from '@/lib/visit-time';
import { VisitBoard } from '@/components/admin/visit-board';
import { Icon, type IconName } from '@/components/ui/icon';
import { getSiteSettings } from '@/lib/settings/get';
import { bookingOpen, customerAccessOpen } from '@/lib/settings/schema';
import { countAccountRequests } from '@/lib/admin/accounts';
import { countWaitingSalonReviews } from './reviews/salon-reviews';
import { MaintenanceButton } from './settings/settings-form';

interface Todo { href: string; icon: IconName; text: string }

export default async function AdminHome() {
  const profile = await requireRole(['receptionist'], '/admin');
  const isDesk = profile.role === 'receptionist';
  const locale = await getLocale();
  const sb = await createClient();
  const now = new Date();
  const todayKey = salonDayKey(now);

  // Only bookings from today on (and last night's open ones) are shown, so filter in the query instead
  // of fetching the whole history and discarding the past rows here.
  const [{ data, error }, names, { data: closedRows }, settings, waiting, asked] = await Promise.all([
    sb.from('bookings')
      .select('*, services(name), stylists(name)')
      .or(deskFilter(now))
      .order('starts_at', { ascending: true }),
    getServiceNames(),
    sb.from('holidays').select('date, name').eq('is_closed', true).gte('date', todayKey).order('date').limit(10),
    isDesk ? null : getSiteSettings(),
    isDesk ? 0 : countWaitingSalonReviews(),
    isDesk ? 0 : countAccountRequests(),
  ]);

  // The front desk can't read hidden services, so their names are filled in here.
  const rows = ((data ?? []) as unknown as BookingJoinRow[])
    .map((b) => (b.services ? b : { ...b, services: names.find((s) => s.id === b.service_id) ?? null }));
  const closed = closedRows ?? [];

  const visits = rows.map((b) => ({ ...toBookingRow(b, locale), dayKey: visitDayKey(b.starts_at) }));
  const days = weekStrip(rows, closed.map((c) => c.date), now, locale);

  const todo: Todo[] = [];
  if (waiting > 0) todo.push({ href: '/admin/reviews', icon: 'star', text: waiting === 1 ? t('1 new review is waiting', locale) : `${waiting} ${t('new reviews are waiting', locale)}` });
  if (asked > 0) todo.push({ href: '/admin/people', icon: 'shield', text: asked === 1 ? t('1 account request is waiting', locale) : `${asked} ${t('account requests are waiting', locale)}` });

  const firstName = (profile.fullName ?? '').split(' ')[0];

  return (
    <div className="apage ahome">
      <header className="ahome__head">
        <div>
          <h1 className="ahead__title">{t(homeGreeting(now), locale)}{firstName ? `, ${firstName}` : ''}</h1>
          <p>{salonDate(now.toISOString(), locale, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <Link href="/admin/blocked-slots" className="btn btn--ghost"><Icon name="ban" size={16} /> {t('Block some time', locale)}</Link>
      </header>

      <LoadError what="bookings" error={error} />

      <div className="ahome__top">
        <NextVisit rows={rows} now={now} locale={locale} failed={!!error} />

        {settings ? (
          <section className="acard asite">
            <h2>{t('Website', locale)}</h2>
            <ul>
              {([
                ['Public site', !settings.maintenance, 'On', 'Paused'],
                ['Online booking', bookingOpen(settings), 'On', settings.bookingMode === 'soon' && !settings.maintenance ? 'Opens soon' : 'Paused'],
                ['Customer sign-in', customerAccessOpen(settings), 'On', 'Paused'],
              ] as const).map(([label, ok, yes, no]) => (
                <li key={label} className={ok ? 'is-ok' : undefined}><span>{t(label, locale)}</span><b>{t(ok ? yes : no, locale)}</b></li>
              ))}
            </ul>
            <div className="asite__foot">
              <MaintenanceButton on={settings.maintenance} />
              <Link href="/admin/settings">{t('Web settings', locale)}</Link>
            </div>
          </section>
        ) : (
          <section className="acard asite">
            <h2>{t('Next closed days', locale)}</h2>
            {closed.length === 0 ? <p className="asite__none">{t('No closed days coming up.', locale)}</p> : (
              <ul>
                {closed.slice(0, 3).map((c) => (
                  <li key={c.date}><span>{holidayName(c.name, locale)}</span><b>{salonDate(`${c.date}T06:00:00Z`, locale, { day: 'numeric', month: 'short' })}</b></li>
                ))}
              </ul>
            )}
            <div className="asite__foot"><Link href="/admin/holidays">{t('Holidays', locale)}</Link></div>
          </section>
        )}
      </div>

      {todo.length > 0 && (
        <div className="atodo">
          {todo.map((x) => (
            <Link key={x.href} href={x.href}><Icon name={x.icon} size={17} /><span>{x.text}</span><Icon name="chevron" size={15} /></Link>
          ))}
        </div>
      )}

      {!error && <VisitBoard visits={visits} days={days} />}
    </div>
  );
}
