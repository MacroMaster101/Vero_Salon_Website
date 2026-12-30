'use client';
import { startTransition, useActionState } from 'react';
import { StylistFields } from '@/app/admin/(protected)/stylists/stylist-form';
import { useAccountModals } from '@/components/account/account-modals';
import { SubmitButton, Toast } from '@/components/admin/form-kit';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';
import type { Stylist } from '@/lib/supabase/types';
import { saveMyCard } from './actions';

export function MyCard({ s, team }: { s: Stylist; team: Pick<Stylist, 'role' | 'tags'>[] }) {
  const tr = useT();
  const { openModal } = useAccountModals();
  const [state, save, pending] = useActionState(async (_: unknown, fd: FormData) => ({ res: await saveMyCard(fd), at: Date.now() }), null);
  return (
    // onSubmit, not action=: React would empty the form after a failed save
    <form className="mycard" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => save(fd)); }}>
      <StylistFields s={s} team={team} mine={<button type="button" className="afm-soft" onClick={() => openModal('profile')}><Icon name="user" size={15} /><span>{tr('Change name or photo')}</span></button>} />
      <div className="mycard__save"><SubmitButton pending={pending}>Save</SubmitButton></div>
      {state && <Toast key={state.at} message={tr('error' in state.res ? state.res.error : 'Saved.')} bad={'error' in state.res} />}
    </form>
  );
}
