'use client';
import { LIMITS, salonToday } from '@/lib/admin/form-limits';
import { createBlock } from '@/app/admin/(protected)/blocked-slots/block-actions';
import { Field } from '@/components/admin/form-kit';
import { Select, type SelectOption } from '@/components/admin/select';
import { FormModal } from '@/components/admin/form-modal';
import { minutesToLabel } from '@/lib/format';
import { stylistAvatarSrc } from '@/lib/stylist-card';
import type { Stylist } from '@/lib/supabase/types';
import { useT } from '@/lib/i18n/locale-context';

function rangeOptions(from: number, to: number): number[] {
  const out: number[] = [];
  for (let m = from; m <= to; m += 30) out.push(m);
  return out;
}

// The whole day, so any opening window (e.g. a 6 AM start) can be blocked.
const START_OPTIONS = rangeOptions(0, 1410);
const END_OPTIONS = rangeOptions(30, 1440);
const time = (m: number): SelectOption => ({ value: String(m), label: minutesToLabel(m), minute: m, icon: 'clock' });

export function BlockForm({ stylists, fab = true }: { stylists: Stylist[]; fab?: boolean }) {
  const tr = useT();
  return (
    <FormModal trigger={{ label: 'Add block', icon: 'plus', variant: fab ? 'fab' : 'primary' }} title="Block off time" icon="ban"
      subtitle="Bookings can't be made in this window."
      action={createBlock} submitLabel="Add block" pendingLabel="Adding…" okToast="Block added.">
      <Field group label="Stylist" required>
        <Select name="stylistId" label="Stylist" options={[{ value: 'all', label: 'Whole salon', icon: 'home' },
          ...stylists.map((s) => ({ value: s.id, label: s.name, img: stylistAvatarSrc(s) }))]} />
      </Field>
      <Field label="Date" required>
        <input name="date" type="date" min={salonToday()} required className="ainput" />
      </Field>
      <div className="atwo">
        <Field group label="Start" required>
          <Select name="startMin" label="Start" defaultValue={360} options={START_OPTIONS.map(time)} />
        </Field>
        <Field group label="End" required>
          <Select name="endMin" label="End" defaultValue={390} options={END_OPTIONS.map(time)} />
        </Field>
      </div>
      <Field label="Reason" optional>
        <input name="reason" type="text" maxLength={LIMITS.reason} placeholder={tr('e.g. Holiday, training')} className="ainput" />
      </Field>
    </FormModal>
  );
}
