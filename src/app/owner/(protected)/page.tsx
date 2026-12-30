import { t } from '@/lib/i18n/translations';
import { getLocale } from '@/app/locale-action';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { deskFilter, salonDayKey, toBookingRow, type BookingJoinRow } from '@/lib/booking-rows';
import { homeGreeting, teamWeek, weekStrip } from '@/lib/admin/home';
import { LoadError } from '@/components/admin/load-error';
import { NextVisit, salonDate } from '@/components/admin/next-visit';
import { visitDayKey } from '@/lib/visit-time';
import { VisitBoard } from '@/components/admin/visit-board';
import { Icon } from '@/components/ui/icon';
import { countWaitingSalonReviews } from '@/app/admin/(protected)/reviews/salon-reviews';

export default async function OwnerHome() {
  const profile = await requireRole(['owner'], '/owner');
  const locale = await getLocale();
  const sb = await createClient();
  const now = new Date();
  const todayKey = salonDayKey(now);

  const [{ data, error }, { data: closed }, { data: stylists }, waiting] = await Promise.all([
    sb.from('bookings')
      .select('*, services(name), stylists(name)')
      .or(deskFilter(now))
      .order('starts_at', { ascending: true }),
    sb.from('holidays').select('date').eq('is_closed', true).gte('date', todayKey).order('date').limit(10),
    sb.from('stylists').select('*').eq('is_active', true).order('sort_order'),
    countWaitingSalonReviews(),
  ]);

  const rows = (data ?? []) as unknown as BookingJoinRow[];
  const visits = rows.map((b) => ({ ...toBookingRow(b, locale), dayKey: visitDayKey(b.starts_at) }));
  const days = weekStrip(rows, (closed ?? []).map((c) => c.date), now, locale);
  // Kaleliya takes walk-ins only, so its stylists never have booked visits to count
  const team = teamWeek(rows, (stylists ?? []).filter((s) => s.location !== 'kaleliya'), now);
  const most = Math.max(1, ...team.list.map((s) => s.count), team.any);
  const firstName = (profile.fullName ?? '').split(' ')[0];

  return (
    <div className="apage ahome">
      <header className="ahome__head">
        <div>
          <h1 className="ahead__title">{t(homeGreeting(now), locale)}{firstName ? `, ${firstName}` : ''}</h1>
          <p>{salonDate(now.toISOString(), locale, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <Link href="/owner/time-off" className="btn btn--ghost"><Icon name="ban" size={16} /> {t('Days off & blocks', locale)}</Link>
      </header>

      <LoadError what="bookings" error={error} />

      <div className="ahome__top">
        <NextVisit rows={rows} now={now} locale={locale} failed={!!error} />
        {!error && (
          <section className="acard asite ateam">
            <h2>{t('Team this week', locale)}</h2>
            {team.list.length === 0 && <p className="asite__none">{t('No stylists on the site yet.', locale)}</p>}
            <ul>
              {[...team.list.slice(0, 4), ...(team.any > 0 ? [{ id: 'any', name: t('Any stylist', locale), count: team.any }] : [])].map((s) => (
                <li key={s.id}>
                  <span>{s.name}</span>
                  <i aria-hidden="true"><i style={{ width: `${(s.count / most) * 100}%` }} /></i>
                  <b aria-label={`${s.count} ${t('booked visits', locale)}`}>{s.count}</b>
                </li>
              ))}
            </ul>
            <div className="asite__foot"><Link href="/owner/team">{t('My team', locale)}</Link></div>
          </section>
        )}
      </div>

      {waiting > 0 && (
        <div className="atodo">
          <Link href="/owner/reviews"><Icon name="star" size={17} /><span>{waiting === 1 ? t('1 new review is waiting', locale) : `${waiting} ${t('new reviews are waiting', locale)}`}</span><Icon name="chevron" size={15} /></Link>
        </div>
      )}

      {!error && <VisitBoard visits={visits} days={days} />}
    </div>
  );
}
