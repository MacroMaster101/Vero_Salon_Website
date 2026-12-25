import { Suspense, type ReactNode } from 'react';
import { AuthLoading } from '@/components/auth/auth-loading';

// One loading boundary shared by /login and /signup. Opening either shows the
// skeleton, but switching between them keeps the old form up until the new one
// is ready, so the switch animation always has both ends. (A loading.tsx per
// page would flash a skeleton in between and cancel it.)
export default function AuthLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<AuthLoading />}>{children}</Suspense>;
}
