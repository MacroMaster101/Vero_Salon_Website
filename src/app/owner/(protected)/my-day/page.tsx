import { t } from '@/lib/i18n/translations';
import { getLocale } from '@/app/locale-action';
import Link from 'next/link';
import { clockText, dateText } from '@/lib/visit-time';
import { requireRole } from '@/lib/supabase/auth';
import { getMyAssignedBookings } from '@/lib/staff/bookings';
import { getServiceNames } from '@/lib/queries';
import { colomboDayWindow, groupByDay, serviceLabel, type StaffBooking } from '@/lib/staff/view';
import { Icon } from '@/components/ui/icon';
import { AdminTitle, AdminEmpty } from '@/components/admin/admin-title';

const TAG_CLASS: Record<string, string> = {
  confirmed: 'tag--confirmed', completed: 'tag--completed', no_show: 'tag--no_show', cancelled: 'tag--cancelled',
};
const TAG_LABEL: Record<string, string> = {
  confirmed: 'Confirmed', completed: 'Completed', no_show: 'No-show', cancelled: 'Cancelled',
};

function AppointmentCard({ b, services, locale }: { b: StaffBooking; services: { id: string; name: string }[]; locale: string }) {
  return (
    <li className="oday__card">
      <span className="oday__time">{clockText(b.starts_at, locale)}</span>
      <span className="oday__who">
        <b>{b.customer_name}</b>
        <span>{t(serviceLabel(services, b.service_id), locale)} · {b.customer_phone}</span>
      </span>
      <span className={`tag ${TAG_CLASS[b.status] ?? ''}`}>{t(TAG_LABEL[b.status] ?? b.status, locale)}</span>
    </li>
  );
}

export default async function OwnerMyDayPage() {
  const locale = await getLocale();
  const profile = await requireRole(['owner'], '/owner/my-day');
  const stylistId = profile.stylistId;

  if (!stylistId) {
    return (
      <div className="apage">
        <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> {t('Home', locale)}</Link>
        <div className="ahead"><AdminTitle icon="clock" eyebrow="My chair" title="My day" /></div>
        <AdminEmpty icon="user" title="Not linked to a stylist yet">
          {t("Your account isn't linked to your stylist profile yet, so there's no chair to show. Ask your web developer to link it.", locale)}
        </AdminEmpty>
      </div>
    );
  }

  const today = colomboDayWindow(0);
  const weekEnd = colomboDayWindow(7);
  const [todays, upcoming, services] = await Promise.all([
    getMyAssignedBookings({ stylistId, from: today.from, to: today.to }),
    getMyAssignedBookings({ stylistId, from: today.to, to: weekEnd.to }),
    getServiceNames(),
  ]);
  const svc = services;
  const week = groupByDay(upcoming, locale);

  return (
    <div className="apage">
      <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> {t('Home', locale)}</Link>
      <div className="ahead"><AdminTitle icon="clock" eyebrow="My chair" title="My day" /></div>
      <p className="lead apage__lead">{dateText(new Date(), locale, { weekday: 'long', day: 'numeric', month: 'long' })} · {t("Your own appointments, not the whole shop's.", locale)}</p>

      <section className="asec">
        <h2 className="asec-title">{t('Today', locale)}<span className="asec-count">{todays.length}</span></h2>
        {todays.length === 0
          ? <AdminEmpty icon="calendar" title="No appointments for you today." />
          : <ul className="oday">{todays.map((b) => <AppointmentCard key={b.id} b={b} services={svc} locale={locale} />)}</ul>}
      </section>

      <section className="asec" style={{ marginTop: '2rem' }}>
        <h2 className="asec-title">{t('Coming up this week', locale)}<span className="asec-count">{upcoming.length}</span></h2>
        {week.length === 0
          ? <AdminEmpty icon="clock" title="Nothing booked for you in the next 7 days." />
          : week.map((day) => (
              <div key={day.dayKey} style={{ marginTop: '0.875rem' }}>
                <p className="oday__day">{day.dayLabel}</p>
                <ul className="oday">{day.items.map((b) => <AppointmentCard key={b.id} b={b} services={svc} locale={locale} />)}</ul>
              </div>
            ))}
      </section>
    </div>
  );
}
