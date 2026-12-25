import Link from 'next/link';
import { requireRole } from '@/lib/supabase/auth';
import { getBusinessHours } from '@/lib/queries';
import { HoursForm } from '@/app/admin/(protected)/content/content-forms';
import { Icon } from '@/components/ui/icon';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function OwnerHoursPage() {
  await requireRole(['owner'], '/owner/hours');
  const hours = await getBusinessHours();
  return (
    <div className="apage">
      <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> Home</Link>
      <div className="ahead"><AdminTitle icon="sun" eyebrow="Schedule" title="Booking hours" /></div>
      <p className="lead apage__lead">When customers can book online (Pasyala only). Walk-in opening hours on the website stay 10 AM – midnight.</p>
      <div className="acontent-grid"><HoursForm hours={hours} /></div>
    </div>
  );
}
