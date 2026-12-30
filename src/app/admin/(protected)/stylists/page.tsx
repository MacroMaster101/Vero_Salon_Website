import { SiteLink } from '@/components/admin/site-link';
import { requireRole } from '@/lib/supabase/auth';
import { getCardLogins } from '@/lib/admin/accounts';
import { createClient } from '@/lib/supabase/server';
import { LoadError } from '@/components/admin/load-error';
import { StylistsList } from './stylists-list';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function StylistsPage() {
  await requireRole(['webdev'], '/admin/stylists');
  const sb = await createClient();
  const [{ data: stylists, error }, logins] = await Promise.all([sb.from('stylists').select('*').order('sort_order'), getCardLogins(false)]);
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="user" eyebrow="Team" title="Stylists" />
        <SiteLink href="/stylists" />
      </div>
      <LoadError what="stylists" error={error} />
      <StylistsList stylists={stylists ?? []} logins={logins} />
    </div>
  );
}
