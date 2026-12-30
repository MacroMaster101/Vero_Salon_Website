import { SiteLink } from '@/components/admin/site-link';
import { AdminEmpty, AdminTitle } from '@/components/admin/admin-title';
import { LoadError } from '@/components/admin/load-error';
import { getLocale } from '@/app/locale-action';
import { t } from '@/lib/i18n/translations';
import { requireRole } from '@/lib/supabase/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { MyCard } from './my-card';

export default async function MyCardPage() {
  const { stylistId } = await requireRole(['staff', 'owner'], '/staff/card');
  const locale = await getLocale();
  const sb = await createClient();
  const [{ data: mine, error }, { data: team }] = stylistId ? await Promise.all([
    createAdminClient().from('stylists').select('*').eq('id', stylistId).maybeSingle(), // staff may not read a hidden card, and a new one is hidden
    sb.from('stylists').select('role, tags'),
  ]) : [{ data: null, error: null }, { data: null }];
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="user" eyebrow="Staff desk" title="My card" />
        {mine?.is_active && <SiteLink href="/stylists" />}
      </div>
      <LoadError what="card" error={error} />
      {mine ? (
        <>
          <p className="lead apage__lead">{t(mine.is_active ? 'This is how customers see you on the site. Changes show as soon as you save.' : 'Your card is not on the site yet. Fill it in, and the owner will switch it on.', locale)}</p>
          <MyCard s={mine} team={team ?? []} />
        </>
      ) : !error && <AdminEmpty icon="user" title="Not linked to a stylist yet">Your account isn’t linked to a stylist chair yet — contact an admin.</AdminEmpty>}
    </div>
  );
}
