import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getProfile, getUser } from '@/lib/supabase/auth';
import { signInPath } from '@/lib/auth/sign-in-path';
import { maySetPassword } from '@/lib/account/email-link-session';
import { ResetForm } from './reset-form';
import { cookies } from 'next/headers';

// The recovery email lands on /auth/callback, which exchanges the code for a
// session and forwards here. No session means the link expired or was reused.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ResetPasswordPage() {
  const user = await getUser();
  if (!user) redirect(signInPath({ form: 'forgot', error: 'expired' }));
  if (!(await maySetPassword(user))) redirect('/?me=password'); // signed in the ordinary way: the account window asks for the current one
  const staff = (await getProfile())?.role === 'staff';
  const cookieStore = await cookies();
  const locale = cookieStore.get('locale')?.value || 'en';
  return <main><ResetForm email={user.email ?? ''} locale={locale} staff={staff} joining={staff && !user.user_metadata?.has_password} /></main>;
}
