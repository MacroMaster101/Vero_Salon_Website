// Account-deletion routine (data-retention/GDPR): removes a user's auth record
// and personal data via the service-role client. Server-only; the calling action
// confirms identity + the typed "DELETE" before invoking. See data-retention test.
import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import { notifyBookingCancelled } from '@/lib/notify';
import { buildBookingChange } from '@/lib/notify/change-payload';
import { removeAvatarFiles } from './avatar-files';

export type DeleteResult =
  | { ok: true }
  | { ok: false; step: 'visits' | 'anonymize' | 'profile' | 'auth'; message: string };

/** Their coming visits free up the chair, and the salon hears about it while the name is still there. */
async function cancelComingVisits(admin: ReturnType<typeof createAdminClient>, userId: string): Promise<string | null> {
  const { data, error } = await admin.from('bookings').update({ status: 'cancelled' })
    .eq('user_id', userId).eq('status', 'confirmed').gt('starts_at', new Date().toISOString())
    .select('reference, starts_at, service_id, service_ids, stylist_id, customer_name, customer_phone, customer_email');
  if (error) return error.message;
  await Promise.all((data ?? []).map(async (b) => {
    try { await notifyBookingCancelled(await buildBookingChange(b)); }
    catch (err) { console.error('[notify] account deletion:', err); }
  }));
  return null;
}

// Cancel the user's coming visits, anonymize their bookings, delete their profile and photos, then delete the auth user.
// Order matters: the irreversible auth delete is LAST so an earlier failure is
// retryable. Note a failure at the final step leaves an orphaned auth.users row
// (still holding the email) after the profile is gone — retry, don't ignore.
export async function deleteUserData(userId: string): Promise<DeleteResult> {
  const admin = createAdminClient();
  const failed = await cancelComingVisits(admin, userId);
  if (failed) return { ok: false, step: 'visits', message: failed };
  const a = await admin.rpc('anonymize_user_bookings', { target: userId });
  if (a.error) return { ok: false, step: 'anonymize', message: a.error.message };
  const p = await admin.from('profiles').delete().eq('id', userId);
  if (p.error) return { ok: false, step: 'profile', message: p.error.message };
  await removeAvatarFiles(userId);
  const d = await admin.auth.admin.deleteUser(userId);
  if (d.error) return { ok: false, step: 'auth', message: d.error.message };
  return { ok: true };
}
