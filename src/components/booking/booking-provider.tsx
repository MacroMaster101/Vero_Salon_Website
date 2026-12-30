'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect } from 'react';

export type BookingPrefill = { name: string; phone: string; email: string };
/** The salon online bookings are for. */
export type BookingSalon = { address: string; phone: string; directions: string };

/** Where the booking page's X leads: the page they came from (this tab only). */
export const CAME_FROM = 'vero-book-from';

/** Link to the booking page, optionally with services or a stylist already picked. */
export function bookHref(slugs: string[] = [], stylist?: string): string {
  const query = [
    slugs.length > 0 && `services=${slugs.map(encodeURIComponent).join(',')}`,
    stylist && `stylist=${encodeURIComponent(stylist)}`,
  ].filter(Boolean).join('&');
  return query ? `/book?${query}` : '/book';
}

const Enabled = createContext(false);

/** Whether this visitor books for themselves (staff use their dashboards). */
export const useBookingEnabled = () => useContext(Enabled);

export function BookingProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const path = usePathname();
  useEffect(() => { try { sessionStorage.setItem(CAME_FROM, path ?? '/'); } catch {} }, [path]);
  return <Enabled.Provider value={enabled}>{children}</Enabled.Provider>;
}
