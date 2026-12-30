import { SiteLink } from '@/components/admin/site-link';
import { getCardLogins } from '@/lib/admin/accounts';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { StylistsList } from '@/app/admin/(protected)/stylists/stylists-list';
import { AdminTitle } from '@/components/admin/admin-title';
import { LoadError } from '@/components/admin/load-error';
import { getLocale } from '@/app/locale-action';
import { t } from '@/lib/i18n/translations';

export default async function OwnerTeamPage() {
  await requireRole(['owner'], '/owner/team');
  const locale = await getLocale();
  const sb = await createClient();
  const [{ data: stylists, error }, logins] = await Promise.all([sb.from('stylists').select('*').order('sort_order'), getCardLogins(true)]);
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="people" eyebrow="Team" title="My team" />
        <SiteLink href="/stylists" />
      </div>
      <p className="lead apage__lead">{t('The people customers see on the site. Drag a card to change the order, or to the other salon.', locale)}</p>
      <LoadError what="stylists" error={error} />
      <StylistsList stylists={stylists ?? []} logins={logins} />
    </div>
  );
}
