import { requireRole } from '@/lib/supabase/auth';
import { getAccounts } from '@/lib/admin/accounts';
import { AccountsPage } from '@/app/admin/(protected)/people/accounts-page';

export default async function OwnerAccountsPage() {
  await requireRole(['owner'], '/owner/accounts');
  return <AccountsPage {...await getAccounts(true)} actorRole="owner" lead="Your staff and reception logins. Need a customer's account? Invite their email and the web dev is asked to hand it over." />;
}
