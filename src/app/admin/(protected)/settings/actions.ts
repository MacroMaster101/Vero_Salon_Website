'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { ALERTS_KEY, getAlertTargets, waDigits } from '@/lib/settings/alerts';
import { MESSAGE_MAX, SETTINGS_KEY, readSettings, settingsSchema, type SiteSettings } from '@/lib/settings/schema';

type Result = { ok: true } | { error: string };

async function write(next: SiteSettings): Promise<Result> {
  const sb = await createClient();
  const { error } = await sb
    .from('site_content')
    .upsert({ key: SETTINGS_KEY, value: next, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) return { error: saveProblem(error) };
  // Every public page, the auth pages and the console read these switches.
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Save the whole Web settings form (webdev only; RLS enforces the same). */
export async function saveSettings(fd: FormData): Promise<Result> {
  await requireRole(['webdev'], '/admin/settings');
  const typed = (box: string) => String(fd.get(box) ?? '').trim();
  if ([typed('maintenanceMessage'), typed('bookingMessage')].some((m) => m.length > MESSAGE_MAX)) return { error: 'One of the texts is too long' };
  const parsed = settingsSchema.safeParse({
    maintenance: fd.get('maintenance') === 'on',
    maintenanceMessage: typed('maintenanceMessage'),
    customerLogin: fd.get('customerLogin') === 'on',
    bookingMode: fd.get('bookingMode'),
    bookingMessage: typed('bookingMessage'),
  });
  if (!parsed.success) return { error: 'Something went wrong. Please try again.' };

  const alerts = { email: typed('alertEmail'), whatsapp: waDigits(typed('alertPhone')) };
  if (alerts.email && !z.email().max(200).safeParse(alerts.email).success) return { error: 'That email doesn’t look right' };
  if (alerts.whatsapp && !/^94\d{9}$/.test(alerts.whatsapp)) return { error: 'Enter a valid Sri Lankan mobile number' };
  const now = await getAlertTargets();
  if (alerts.email !== now.email || alerts.whatsapp !== now.whatsapp) {
    const sb = await createClient();
    const { error } = await sb.from('private_settings').upsert({ key: ALERTS_KEY, value: alerts, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) return { error: saveProblem(error) };
  }
  return write(parsed.data);
}

/** The one-tap maintenance switch on the Control room. */
export async function setMaintenance(fd: FormData): Promise<Result> {
  await requireRole(['webdev'], '/admin');
  const sb = await createClient();
  const { data } = await sb.from('site_content').select('value').eq('key', SETTINGS_KEY).maybeSingle();
  const current = readSettings(data?.value);
  return write({ ...current, maintenance: fd.get('on') === '1' });
}
