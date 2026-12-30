'use client';
import { useOptimistic, useState, useTransition } from 'react';
import { ListToolbar, type FilterChip } from '@/components/admin/list-toolbar';
import { DeleteForm, Toast } from '@/components/admin/form-kit';
import { DragHandle, DragList } from '@/components/admin/drag-list';
import { saveOrder } from '@/lib/admin/order-actions';
import { FormModal } from '@/components/admin/form-modal';
import { CardImg } from '@/components/admin/media-card';
import { useViewMode } from '@/components/admin/use-view-mode';
import { ViewToggle } from '@/components/admin/view-toggle';
import { InviteToCard, invitePage, useInviteToast } from '../people/invite-form';
import { StylistFields } from './stylist-form';
import { createStylist, updateStylist, deleteStylist, moveStylist } from './actions';
import { ToolArt } from '@/components/site/splash-tools';
import { Icon } from '@/components/ui/icon';
import { ratingLabel, stylistAbout, stylistAvatarSrc, stylistTools } from '@/lib/stylist-card';
import { dicebearUrl } from '@/lib/avatar';
import type { Stylist } from '@/lib/supabase/types';
import { useLocale, useT } from '@/lib/i18n/locale-context';

function AddButton({ team }: { team: Stylist[] }) {
  const toast = useInviteToast('Stylist added.');
  return (
    <FormModal trigger={{ label: 'Add stylist', icon: 'plus', variant: 'fab' }} title="New stylist" icon="user" big
      action={createStylist} submitLabel="Add stylist" pendingLabel="Adding…" okToast={toast} more={invitePage}>
      <StylistFields team={team} />
    </FormModal>
  );
}

/** Edit popup + Delete — one instance per item, shared by row and card views. */
function StylistActions({ s, team }: { s: Stylist; team: Stylist[] }) {
  const tr = useT();
  return (
    <>
      <FormModal trigger={{ label: 'Edit', icon: 'pen' }} title="Edit stylist" subtitle={s.name} icon="user" big
        action={updateStylist}>
        <input type="hidden" name="id" value={s.id} />
        <StylistFields s={s} team={team} />
      </FormModal>
      <DeleteForm action={deleteStylist} id={s.id} iconOnly confirm={`${tr('Delete')} "${s.name}"?`} />
    </>
  );
}

type LoginProps = { login?: string; onInvited: (note: string) => void };
/** Their own login: the email they use, or a button to invite them. */
function Login({ s, login, onInvited }: { s: Stylist } & LoginProps) {
  const tr = useT();
  const [inviting, setInviting] = useState(false); // their link is still on show, though they have a login by now
  if (login === undefined || inviting) return <InviteToCard card={s} onSent={onInvited} onBusy={setInviting} />;
  return <span className="scard__mail" title={tr('Has their own login')}><Icon name="check" size={14} /><span>{login || tr('Has their own login')}</span></span>;
}

function EditRow({ s, team, ...login }: { s: Stylist; team: Stylist[] } & LoginProps) {
  const tr = useT();
  return (
    <li className="arow">
      <DragHandle name={s.name} />
      <span className="arow__thumb arow__thumb--round"><CardImg src={stylistAvatarSrc(s)} fallbackSrc={dicebearUrl(s.slug || s.name)} /></span>
      <div className="arow__head">
        <span className="arow__name">{s.name}</span>
        <span className="arow__meta">{s.role}{s.is_active ? '' : ` · ${tr('hidden')}`}</span>
      </div>
      <div className="arow__actions">
        <Login s={s} {...login} />
        <StylistActions s={s} team={team} />
      </div>
    </li>
  );
}

const PLACE = { pasyala: 'Pasyala', kaleliya: 'Kaleliya', both: 'Both salons' };
type Place = keyof typeof PLACE;
const placeOf = (s: Stylist): Place => s.location ?? 'pasyala';

/** Their card as the site shows it: photo, drawn tools, description and what they do best. */
function StylistCard({ s, team, ...login }: { s: Stylist; team: Stylist[] } & LoginProps) {
  const tr = useT();
  const about = stylistAbout(s, useLocale());
  const rating = ratingLabel(s.rating, s.rating_count);
  return (
    <li className={`scard${s.is_active ? '' : ' is-hidden'}`}>
      <div className="scard__photo">
        <CardImg src={stylistAvatarSrc(s)} fallbackSrc={dicebearUrl(s.slug || s.name)} />
        {!s.is_active && <span className="scard__off">{tr('Hidden')}</span>}
      </div>
      <div className="scard__in">
        <DragHandle name={s.name} />
        <h3>{s.name}</h3>
        <span className="scard__role">{tr(s.role) || tr('Stylist')}</span>
        <div className="scard__tools" aria-hidden="true">{stylistTools(s).map((id) => <ToolArt key={id} id={id} />)}</div>
        <p className={about ? undefined : 'is-empty'}>{about || tr('No description yet')}</p>
        {s.tags.length > 0 && <strong>{s.tags.map((x) => tr(x)).join(', ')}</strong>}
        {rating.reviews && <small><Icon name="star" size={14} />{rating.stars.replace('★ ', '')} {rating.reviews}</small>}
        <div className="scard__login"><Login s={s} {...login} /></div>
        <div className="scard__actions"><StylistActions s={s} team={team} /></div>
      </div>
    </li>
  );
}

export function StylistsList({ stylists, logins }: { stylists: Stylist[]; /** card id → email of the login it belongs to */ logins: Record<string, string> }) {
  const tr = useT();
  const [mode, setMode] = useViewMode('stylists');
  // a card let go over another salon is there at once, while it is being saved
  const [team, showMoved] = useOptimistic(stylists, (all, to: { id: string; place: Place }) => all.map((s) => (s.id === to.id ? { ...s, location: to.place } : s)));
  const [, startMove] = useTransition();
  const [note, setNote] = useState<{ n: number; text: string; bad: boolean } | null>(null);
  const say = (text: string, bad = false) => setNote((was) => ({ n: (was?.n ?? 0) + 1, text: tr(text), bad }));
  const move = (id: string, place: string) => startMove(async () => {
    showMoved({ id, place: place as Place });
    const res = await moveStylist(id, place), bad = 'error' in res;
    say(bad ? res.error : `${tr('Moved to')} ${tr(PLACE[place as Place])}`, bad);
  });
  const chips: FilterChip<Stylist>[] = [
    { id: 'all', label: 'All', match: () => true },
    { id: 'active', label: 'Active', match: (s) => s.is_active },
    { id: 'hidden', label: 'Hidden', match: (s) => !s.is_active },
  ];
  return (
    <div className="acrud acrud--full">
        <ListToolbar
          items={team}
          placeholder="Search stylists…"
          searchText={(s) => `${s.name} ${s.role} ${(s.tags ?? []).join(' ')}`}
          chips={chips}
          emptyLabel="No stylists match your filters."
          right={<ViewToggle mode={mode} onChange={setMode} />}
          add={<AddButton team={stylists} />}
          empty={{ icon: 'user', title: 'No stylists yet', text: 'Add your first stylist so customers can pick who they book with.' }}
          render={(rows) => (Object.keys(PLACE) as Place[]).map((place) => {
            const here = rows.filter((s) => placeOf(s) === place);
            if (!here.length && rows.length < team.length) return null; // looking for someone: only the groups they are in
            const save = (ids: string[]) => saveOrder('stylists', ids);
            return (
              <section className="sgroup" key={place} data-drop={place} aria-label={tr(PLACE[place])}>
                <h2><Icon name="pin" size={17} />{tr(PLACE[place])}<span>{here.length}</span></h2>
                {here.length === 0 && <p>{tr('Nobody here yet. Drag a card here.')}</p>}
                {mode === 'cards'
                  ? <DragList items={here} idOf={(s) => s.id} save={save} onMoveOut={move} className="scards">{(s) => <StylistCard key={s.id} s={s} team={stylists} login={logins[s.id]} onInvited={say} />}</DragList>
                  : <DragList items={here} idOf={(s) => s.id} save={save} onMoveOut={move} className="alist">{(s) => <EditRow key={s.id} s={s} team={stylists} login={logins[s.id]} onInvited={say} />}</DragList>}
              </section>
            );
          })}
        />
        {note && <Toast key={note.n} message={note.text} bad={note.bad} />}
    </div>
  );
}
