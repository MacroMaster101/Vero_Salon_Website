'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import type { Profile } from '@/lib/supabase/auth';
import type { UserMetadata } from '@/lib/avatar';
import type { CameBack } from '@/lib/account/sign-in-methods';

export type AccountModal = 'profile' | 'bookings' | 'security' | 'settings';

// Fetched when it is first opened, so no page carries it.
const AccountWindow = dynamic(() => import('./account-window').then((m) => m.AccountWindow), { ssr: false });

const Ctx = createContext<{ openModal: (m: AccountModal) => void }>({ openModal: () => {} });
export function useAccountModals() { return useContext(Ctx); }

const RESULTS: string[] = ['google', 'google-taken', 'google-failed', 'email', 'email-half', 'email-failed', 'password'] satisfies CameBack[];

/** Hosts the account window (profile, bookings, security, settings), so the header's account menu and the phone menu can open
 *  it on the part they name. Google and email links bring people back to it with ?me= (lib/account/sign-in-methods.ts). */
export function AccountModalsProvider({ profile, userMetadata, locale = 'en', children }: {
  profile: Profile | null;
  userMetadata?: UserMetadata | null;
  locale?: string;
  children: ReactNode;
}) {
  const [part, setPart] = useState<AccountModal | null>(null);
  const [cameBack, setCameBack] = useState<CameBack | null>(null);
  const signedIn = profile !== null;

  useEffect(() => {
    const url = new URL(window.location.href);
    const came = url.searchParams.get('me');
    if (!came || !RESULTS.includes(came)) return;
    url.searchParams.delete('me');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    if (!signedIn) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setCameBack(came as CameBack);
    setPart('security');
  }, [signedIn]);

  const close = useCallback(() => { setPart(null); setCameBack(null); }, []);
  const value = useMemo(() => ({ openModal: (m: AccountModal) => { setCameBack(null); setPart(m); } }), []);

  return (
    <Ctx.Provider value={value}>
      {children}
      {profile && part && <AccountWindow part={part} onPart={setPart} onClose={close} profile={profile} userMetadata={userMetadata} cameBack={cameBack} locale={locale} />}
    </Ctx.Provider>
  );
}
