'use server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getProfile, getUser } from '@/lib/supabase/auth';
import { wrongPassword } from '@/lib/account/check-password';
import { signInMethods } from '@/lib/account/sign-in-methods';
import { isDeleteConfirmed } from '@/lib/account/guards';
import { deleteUserData } from '@/lib/account/delete';

export async function deleteMyAccount(_prev: { error: string } | undefined, formData: FormData): Promise<{ error: string } | undefined> {
  const profile = await getProfile();
  if (!profile) return { error: 'Not signed in.' };
  // Only customer accounts may delete themselves. Check the real DB role, not
  // the "View as" role, so a webdev previewing as a customer can't do it, and
  // staff/owner can't call this action directly and orphan their chair.
  if (profile.realRole !== 'user') {
    return { error: 'Team accounts can’t be deleted here. Ask the salon owner.' };
  }
  if (!isDeleteConfirmed(String(formData.get('confirm') ?? ''))) {
    return { error: 'Type DELETE to confirm.' };
  }
  const user = await getUser();
  if (user?.email && signInMethods(user).password) {
    const wrong = await wrongPassword(user.email, formData.get('current'));
    if (wrong) return { error: wrong };
  }
  const result = await deleteUserData(profile.userId); // userId from the session, never from input
  if (!result.ok) return { error: `Deletion failed (${result.step}). Please contact the salon.` };
  const sb = await createClient();
  await sb.auth.signOut();
  redirect('/?deleted=1');
}
