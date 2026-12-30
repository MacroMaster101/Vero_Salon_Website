import { AdminTitle } from '@/components/admin/admin-title';
import { LoadError } from '@/components/admin/load-error';
import { getLocale } from '@/app/locale-action';
import type { getAccounts } from '@/lib/admin/accounts';
import { t } from '@/lib/i18n/translations';
import { InviteStaffButton } from './invite-form';
import { PeopleList } from './people-list';

/** Logins and what they may do; the same page for the web dev and the owner, with different people on it. */
export async function AccountsPage({ people, stylists, error, stylistError, actorRole, lead }: Awaited<ReturnType<typeof getAccounts>> & { actorRole: 'webdev' | 'owner'; lead: string }) {
  const locale = await getLocale();
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="shield" eyebrow="Team &amp; access" title="Accounts" />
        <InviteStaffButton owner={actorRole === 'owner'} />
      </div>
      <p className="lead apage__lead">{t(lead, locale)}</p>
      <LoadError what="accounts" error={error} />
      {/* Without the stylist list the role form's dropdown silently collapses to
          "— no stylist —", so saving would unlink a staff member from their card. */}
      <LoadError what="stylists" error={stylistError} />
      {!error && !stylistError && <PeopleList people={people} stylists={stylists} actorRole={actorRole} />}
    </div>
  );
}
