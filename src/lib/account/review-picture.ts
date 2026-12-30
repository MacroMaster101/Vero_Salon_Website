import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import { profilePicture } from '@/lib/review-face';

/** After someone changes their picture, their salon reviews follow. Best effort: the profile change stands either way. */
export async function syncReviewPicture(userId: string): Promise<void> {
  try {
    const admin = createAdminClient();
    const { data } = await admin.auth.admin.getUserById(userId);
    if (!data.user) return;
    const { photo, face } = profilePicture(data.user.user_metadata, process.env.NEXT_PUBLIC_SUPABASE_URL);
    await admin.from('salon_reviews').update({ photo_url: photo, ...(face ? { face } : {}) }).eq('user_id', userId);
  } catch (err) {
    console.error('[reviews] picture sync skipped:', err);
  }
}
