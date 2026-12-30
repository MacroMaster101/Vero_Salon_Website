import { requireRole } from '@/lib/supabase/auth';
import { getAccounts } from '@/lib/admin/accounts';
import { AccountsPage } from './accounts-page';

export default async function PeoplePage() {
  await requireRole(['webdev'], '/admin/people');
  return <AccountsPage {...await getAccounts(false)} actorRole="webdev" lead="Every account on the site. Customers stay with you until you hand one to the owner." />;
}
