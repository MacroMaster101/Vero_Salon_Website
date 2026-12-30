import 'server-only';
import { env } from '@/lib/env';
import { createAdminClient } from '@/lib/supabase/admin';

/** Where the salon hears about bookings: '' means nobody. The number is digits only, like 94771234567. */
export type AlertTargets = { email: string; whatsapp: string };
export const ALERTS_KEY = 'alerts';

/** "077 123 4567" and "+94771234567" are the same phone, written the way WhatsApp wants it. */
export const waDigits = (phone: string) => phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '94');

/** As saved in Web settings. Until someone saves there, the old env values count. */
export async function getAlertTargets(): Promise<AlertTargets> {
  const old = { email: env.salonNotifyEmail, whatsapp: waDigits(env.whatsappSalonNumber) };
  try {
    const { data } = await createAdminClient().from('private_settings').select('value').eq('key', ALERTS_KEY).maybeSingle();
    if (!data) return old;
    const { email, whatsapp } = data.value;
    return { email: typeof email === 'string' ? email : '', whatsapp: typeof whatsapp === 'string' ? whatsapp : '' };
  } catch {
    return old;
  }
}
