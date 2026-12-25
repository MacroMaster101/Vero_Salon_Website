'use client';
import { usePathname } from 'next/navigation';
import { AuthSkeleton } from './auth-skeleton';

/** Loading state for Sign in and New here, in the shape of the page being opened. */
export function AuthLoading() {
  const signup = usePathname() === '/signup';
  return <AuthSkeleton variant={signup ? 'signup' : 'signin'} tabs fields={signup ? 4 : 2} forgotLink={!signup} back={{ href: '/', labelKey: 'Back to home' }} />;
}
