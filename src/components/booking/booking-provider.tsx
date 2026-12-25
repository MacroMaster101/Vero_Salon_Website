'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Service, Stylist } from '@/lib/supabase/types';
import { BookingModal } from './booking-modal';

type BookingCtx = {
  open: boolean;
  enabled: boolean;
  openBooking: () => void;
  /** open the booking with these services already picked (the price list on /services) */
  openBookingWith: (serviceIds: string[]) => void;
  closeBooking: () => void;
  locale: string;
};

const Ctx = createContext<BookingCtx | null>(null);

export function useBooking(): BookingCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}

export type BookingPrefill = { name: string; phone: string; email: string };

export function BookingProvider({
  services,
  stylists,
  enabled,
  closedMessage = null,
  prefill,
  locale = 'en',
  children,
}: {
  services: Service[];
  stylists: Stylist[];
  enabled: boolean;
  /** set when online booking is switched off in Web settings: the modal shows this instead of the form */
  closedMessage?: string | null;
  prefill?: BookingPrefill | null;
  locale?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const openBooking = useCallback(() => {
    if (enabled) { setPicked([]); setOpen(true); }
  }, [enabled]);
  const openBookingWith = useCallback((serviceIds: string[]) => {
    if (enabled) { setPicked(serviceIds); setOpen(true); }
  }, [enabled]);
  const closeBooking = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ open, enabled, openBooking, openBookingWith, closeBooking, locale }),
    [open, enabled, openBooking, openBookingWith, closeBooking, locale],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {enabled && (
        <BookingModal open={open} initialServiceIds={picked} onClose={closeBooking} services={services} stylists={stylists} prefill={prefill} locale={locale} closedMessage={closedMessage} />
      )}
    </Ctx.Provider>
  );
}
