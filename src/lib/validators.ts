// Shared Zod schemas for user-facing input (booking details, Sri Lankan phone).
// Reused by both client forms and server actions so validation stays in sync.
import { z } from 'zod';

// Sri Lankan mobile: local 0xxxxxxxxx (10 digits) or +94xxxxxxxxx. Spaces allowed.
export const slLankaPhone = z.string().transform((s) => s.replace(/[\s-]/g, '')).pipe(
  z.string().regex(/^(?:\+94|0)\d{9}$/, 'Enter a valid Sri Lankan mobile number'),
);

/** The part after +94. People also type or paste the 0, 94, 0094 or +94, so those are dropped. */
export function slPhoneLocal(value: string): string {
  return value.trimStart()
    .replace(/^(?:\+\s*94|0094|94(?=(?:[\s-]*\d){9}))[\s-]*/, '')
    .replace(/^0[\s-]*/, '');
}

export const bookingDetailsSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80, 'That name is too long'),
  phone: slLankaPhone,
  email: z.string().trim().min(1, 'Please enter your email').email('That email doesn’t look right').max(200, 'That email is too long'),
  notes: z.string().max(500, 'Please keep the note under 500 letters').default(''),
});
export type BookingDetails = z.infer<typeof bookingDetailsSchema>;

export const createBookingSchema = bookingDetailsSchema.extend({
  // One or more services booked as a single combined visit. The first entry is
  // the "primary" service (stored in bookings.service_id); the full list goes to
  // bookings.service_ids. Deduped; the real limit is time (the visit must
  // fit one opening session), the cap only refuses nonsense.
  serviceIds: z.array(z.string().uuid()).min(1, 'Pick at least one service').max(40),
  stylistId: z.string().uuid().nullable(), // null = no preference
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
});
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
