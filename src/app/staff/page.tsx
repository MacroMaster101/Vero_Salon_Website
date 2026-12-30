import { getProfile } from '@/lib/supabase/auth';
import { getMyAssignedBookings } from '@/lib/staff/bookings';
import { getServiceNames } from '@/lib/queries';
import { colomboDayWindow } from '@/lib/staff/view';
import { getLocale } from '@/app/locale-action';
import { dateText } from '@/lib/visit-time';
import { TodayView } from './today-view';
import { AdminTitle, AdminEmpty } from '@/components/admin/admin-title';

export default async function StaffTodayPage() {
  const profile = await getProfile();
  const stylistId = profile?.stylistId ?? null;

  if (!stylistId) {
    return (
      <div className="apage">
        <div className="ahead"><AdminTitle icon="grid" eyebrow="Staff desk" title="Today" /></div>
        <AdminEmpty icon="user" title="Not linked to a stylist yet">Your account isn’t linked to a stylist chair yet — contact an admin.</AdminEmpty>
      </div>
    );
  }

  const { from, to } = colomboDayWindow(0);
  const [bookings, services] = await Promise.all([
    getMyAssignedBookings({ stylistId, from, to }),
    getServiceNames(),
  ]);

  return (
    <TodayView
      initialBookings={bookings}
      services={services}
      dayTitle={dateText(new Date(), await getLocale(), { weekday: 'long', day: 'numeric', month: 'short' })}
    />
  );
}
