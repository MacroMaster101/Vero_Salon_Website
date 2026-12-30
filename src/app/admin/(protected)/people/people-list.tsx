'use client';
import { ListToolbar, type FilterChip } from '@/components/admin/list-toolbar';
import { useActionState } from 'react';
import { Field, DeleteForm, Toast } from '@/components/admin/form-kit';
import { FormModal } from '@/components/admin/form-modal';
import { Select } from '@/components/admin/select';
import { Icon, type IconName } from '@/components/ui/icon';
import { CardImg } from '@/components/admin/media-card';
import { setRole, setOwnerAccess, adminDeleteUser } from './actions';
import { assignableRoles, canSetRole } from '@/lib/auth/role-rules';
import { dicebearUrl } from '@/lib/avatar';
import type { Role } from '@/lib/auth/roles';
import { useT } from '@/lib/i18n/locale-context';

export interface Person {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  stylist_id: string | null;
  /** 'asked': the owner wants to handle this customer; 'given': they may */
  owner_access: 'asked' | 'given' | null;
  /** Resolved avatar URL (auth metadata via service role); DiceBear fallback when absent. */
  avatar_src?: string;
}
export interface Stylist { id: string; name: string; }

const ROLE_ICONS: Record<Role, IconName> = { webdev: 'cog', owner: 'crown', receptionist: 'phone', staff: 'scissors', user: 'user' };
const roleLabel = (r: string) => (r === 'webdev' ? 'Web dev' : r[0]!.toUpperCase() + r.slice(1));

function RoleForm({ p, stylists, actorRole }: { p: Person; stylists: Stylist[]; actorRole: Role }) {
  return (
    <FormModal trigger={{ label: 'Edit access', icon: 'shield' }} title="Edit access" subtitle={p.full_name ?? p.email ?? ''} icon="shield" action={setRole}>
      <input type="hidden" name="id" value={p.id} />
      <Field group label="Role" required hint="Staff see their own schedule. A receptionist sees all bookings.">
        <Select name="role" label="Role" defaultValue={p.role} options={assignableRoles(actorRole).map((r) => ({ value: r, label: roleLabel(r), icon: ROLE_ICONS[r] }))} />
      </Field>
      <Field group label="Linked stylist" optional hint="Links a staff login to their stylist card and bookings.">
        <Select name="stylist_id" label="Linked stylist" defaultValue={p.stylist_id}
          options={[{ value: '', label: 'No stylist', icon: 'ban' }, ...stylists.map((s) => ({ value: s.id, label: s.name, icon: 'scissors' }))]} />
      </Field>
    </FormModal>
  );
}

/** One press: a customer's account goes to the owner, or back to the web dev only. */
function HandOver({ p, give, label, strong }: { p: Person; give: boolean; label: string; strong?: boolean }) {
  const tr = useT();
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => ({ res: await setOwnerAccess(fd), at: Date.now() }), null);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={p.id} />
      {give && <input type="hidden" name="give" value="1" />}
      <button type="submit" className={strong ? 'btn btn--primary' : 'afm-soft'} disabled={pending}>{!strong && <Icon name={give ? 'crown' : 'xmark'} size={15} />}<span>{tr(label)}</span></button>
      {state && 'error' in state.res && <Toast key={state.at} message={tr(state.res.error)} bad />}
    </form>
  );
}

export function PeopleList({ people, stylists, actorRole }: { people: Person[]; stylists: Stylist[]; actorRole: Role }) {
  const tr = useT();
  const dev = actorRole === 'webdev';
  const asked = dev ? people.filter((p) => p.role === 'user' && p.owner_access === 'asked') : [];
  const role = (id: string, label: string): FilterChip<Person> => ({ id, label, match: (p) => p.role === id });
  const chips: FilterChip<Person>[] = [
    { id: 'all', label: 'All', match: () => true },
    ...(dev ? [{ id: 'lead', label: 'Owner & dev', match: (p: Person) => p.role === 'owner' || p.role === 'webdev' }] : []),
    role('receptionist', 'Receptionist'), role('staff', 'Staff'), role('user', dev ? 'Customers' : 'From the web dev'),
  ];
  return (
    <>
    {asked.length > 0 && (
      <section className="aasked">
        <h2>{tr('The owner asked for these accounts')}</h2>
        <ul>
          {asked.map((p) => (
            <li key={p.id}>
              <span className="aperson__avatar"><CardImg src={p.avatar_src ?? dicebearUrl(p.email ?? p.full_name)} fallbackSrc={dicebearUrl(p.email ?? p.full_name)} alt="" /></span>
              <div className="aperson__id"><b>{p.full_name ?? '—'}</b><span>{p.email}</span></div>
              <div className="aperson__actions"><HandOver p={p} give={false} label="Not now" /><HandOver p={p} give label="Hand over" strong /></div>
            </li>
          ))}
        </ul>
      </section>
    )}
    <ListToolbar
      items={people}
      placeholder="Search name or email…"
      searchText={(p) => `${p.full_name ?? ''} ${p.email ?? ''}`}
      chips={chips}
      emptyLabel="No people match your filters."
      empty={{ icon: 'people', title: 'No accounts here yet', text: 'Invite a staff member to get started.' }}
      render={(rows) => (
        <ul className="aplist">
          {rows.map((p) => {
            const fallback = dicebearUrl(p.email ?? p.full_name);
            const canTouch = canSetRole(actorRole, p.role as Role, p.role as Role);
            const linked = stylists.find((s) => s.id === p.stylist_id);
            return (
              <li key={p.id} className="aperson">
                <span className="aperson__avatar">
                  <CardImg src={p.avatar_src ?? fallback} fallbackSrc={fallback} alt="" />
                </span>
                <div className="aperson__id">
                  <b>{p.full_name ?? '—'}</b>
                  <span>{p.email}</span>
                </div>
                <div className="aperson__tags">
                  <span className={`arole arole--${p.role}`}>{tr(roleLabel(p.role))}</span>
                  {dev && p.role === 'user' && p.owner_access === 'given' && <span className="arole arole--owner"><Icon name="crown" size={12} />{tr('With the owner')}</span>}
                  {linked && <span className="arole arole--link"><Icon name="scissors" size={12} />{linked.name}</span>}
                </div>
                <div className="aperson__actions">
                  {dev && p.role === 'user' && (p.owner_access === 'given'
                    ? <HandOver p={p} give={false} label="Take back" />
                    : <HandOver p={p} give label="Give to owner" />)}
                  {canTouch && <RoleForm p={p} stylists={stylists} actorRole={actorRole} />}
                  {canTouch && actorRole === 'webdev' && (
                    <DeleteForm
                      action={adminDeleteUser}
                      id={p.id}
                      iconOnly
                      confirm={`${p.full_name ?? p.email ?? ''} — ${tr('Delete this user, cancel their coming visits and anonymize their bookings? Their linked stylist card is removed too (hidden instead if it has booking history). This cannot be undone.')}`}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    />
    </>
  );
}
