import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';

/** Delete someone's uploaded profile photos, all but `keep`. Best effort: a file left behind breaks nothing. */
export async function removeAvatarFiles(userId: string, keep?: string): Promise<void> {
  try {
    const box = createAdminClient().storage.from('avatars');
    const { data } = await box.list(userId);
    const old = (data ?? []).map((f) => `${userId}/${f.name}`).filter((p) => p !== keep);
    if (old.length) await box.remove(old);
  } catch (err) {
    console.error('[avatar] old photos not removed:', err);
  }
}
