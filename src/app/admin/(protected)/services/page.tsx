import { SiteLink } from '@/components/admin/site-link';
import { requireRole } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { LoadError } from '@/components/admin/load-error';
import { ServicesManager } from './services-list';
import { getAllServiceCategories } from '@/lib/queries';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function ServicesPage() {
  await requireRole(['webdev'], '/admin/services');
  const sb = await createClient();
  const [{ data: services, error }, categories] = await Promise.all([sb.from('services').select('*').order('sort_order'), getAllServiceCategories()]);
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="scissors" eyebrow="Catalogue" title="Services" />
        <SiteLink href="/services" />
      </div>
      <LoadError what="services" error={error} />
      <ServicesManager services={services ?? []} categories={categories} />
    </div>
  );
}
