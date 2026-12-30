import { t } from '@/lib/i18n/translations';
import { getLocale } from '@/app/locale-action';
import { SiteLink } from '@/components/admin/site-link';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { ServicesManager } from '@/app/admin/(protected)/services/services-list';
import { getAllServiceCategories } from '@/lib/queries';
import { Icon } from '@/components/ui/icon';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function OwnerServicesPage() {
  const locale = await getLocale();
  await requireRole(['owner'], '/owner/services');
  const sb = await createClient();
  const [{ data: services }, categories] = await Promise.all([sb.from('services').select('*').order('sort_order'), getAllServiceCategories()]);
  return (
    <div className="apage">
      <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> Home</Link>
      <div className="ahead">
        <AdminTitle icon="scissors" eyebrow="Menu" title="Prices & services" />
        <SiteLink href="/services" />
      </div>
      <p className="lead apage__lead">{t('Your service categories. Open one to see and edit the services inside it, with prices and how long they take.', locale)}</p>
      <ServicesManager services={services ?? []} categories={categories} />
    </div>
  );
}
