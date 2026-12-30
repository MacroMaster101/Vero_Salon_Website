// Site-wide switches the web developer controls from /admin/settings.
// Stored as one JSON row in site_content (key 'settings'): public read, only a
// webdev may write (RLS: auth_role() = 'admin' ⇒ webdev since migration 0016).
// Pure (no server deps) so the rules below are unit-testable.
import { z } from 'zod';
import type { Role } from '@/lib/auth/roles';

export const SETTINGS_KEY = 'settings';

export const BOOKING_MODES = ['open', 'soon', 'paused'] as const;
export type BookingMode = (typeof BOOKING_MODES)[number];
export const MESSAGE_MAX = 300;
/** Before the three choices there was an on/off switch, and an env value for "not started yet". They count until Web settings are saved. */
const oldBookingMode = (v: object): BookingMode =>
  'booking' in v && v.booking === false ? 'paused' : process.env.NEXT_PUBLIC_COMING_SOON === 'true' ? 'soon' : 'open';

export const settingsSchema = z.object({
  /** notice strip for everyone + customer sign-in and booking paused */
  maintenance: z.boolean().catch(false).default(false),
  maintenanceMessage: z.string().trim().max(MESSAGE_MAX).catch('').default(
    "We're doing some maintenance — online booking and sign-in are paused for now. Call us to book.",
  ),
  /** customer sign-in and new sign-ups (the team can always sign in) */
  customerLogin: z.boolean().catch(true).default(true),
  /** online booking: open, not started yet, or stopped for a while */
  bookingMode: z.enum(BOOKING_MODES),
  bookingMessage: z.string().trim().max(MESSAGE_MAX).catch('').default(
    'Online booking is paused right now. Please call or WhatsApp us to book.',
  ),
});
export type SiteSettings = z.infer<typeof settingsSchema>;
export const DEFAULT_SETTINGS: SiteSettings = settingsSchema.parse({ bookingMode: oldBookingMode({}) });

/** Parse a stored (possibly partial or junk) value over the defaults. */
export function readSettings(value: unknown): SiteSettings {
  const base = value && typeof value === 'object' ? value : {};
  const mode = BOOKING_MODES.find((m) => 'bookingMode' in base && base.bookingMode === m) ?? oldBookingMode(base);
  const r = settingsSchema.safeParse({ ...base, bookingMode: mode });
  return r.success ? r.data : DEFAULT_SETTINGS;
}

/** Everyone except plain customers is "the team" and is never locked out. */
export function isTeam(role: Role | null | undefined): boolean {
  return !!role && role !== 'user';
}

/** May this account (null = signed out) sign in / stay signed in as a customer? */
export function customerAccessOpen(s: SiteSettings): boolean {
  return s.customerLogin && !s.maintenance;
}

/** Is online booking open to the public right now? */
export function bookingOpen(s: SiteSettings): boolean {
  return s.bookingMode === 'open' && !s.maintenance;
}

/** For the sign-in pop-up while customers can't sign in: what they can do instead. Null when sign-in is on. */
export function signInClosed(s: SiteSettings, phone: string): { phone: string; canBook: boolean; message: string | null } | null {
  return customerAccessOpen(s) ? null : { phone, canBook: bookingOpen(s), message: s.maintenance ? bookingStopped(s) : null };
}

/** What to tell someone who wants to book while it is stopped; null when it is open or has not started yet. */
export function bookingStopped(s: SiteSettings): string | null {
  if (s.maintenance) return s.maintenanceMessage || DEFAULT_SETTINGS.maintenanceMessage;
  return s.bookingMode === 'paused' ? s.bookingMessage || DEFAULT_SETTINGS.bookingMessage : null;
}
