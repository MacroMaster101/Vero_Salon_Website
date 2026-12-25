import type { StylistLocation } from '@/lib/supabase/types';

type Placed = { location?: StylistLocation };

/** Does this stylist work at that salon? No salon saved means Pasyala. */
export const worksAt = (stylist: Placed, salon: string) =>
  (stylist.location ?? 'pasyala') === salon || stylist.location === 'both';

/** Online booking is for Pasyala only (see salon-locations.ts). */
export const bookableOnline = (stylist: Placed) => worksAt(stylist, 'pasyala');
