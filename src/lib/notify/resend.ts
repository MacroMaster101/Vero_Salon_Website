// Email channel: sends booking emails via Resend. Server-only (uses the
// secret API key). Implements the Notifier interface from ./types.
// Confirmations go to the customer; cancel/reschedule notices go to the
// customer AND to the salon's alert address (Web settings).
import 'server-only';
import { Resend } from 'resend';
import type { Notifier, BookingConfirmation, BookingChange } from './types';
import { confirmationHtml, changeHtml, salonChangeHtml } from './templates';
import { plainText } from './email-layout';
import { env } from '@/lib/env';
import { getAlertTargets } from '@/lib/settings/alerts';

export class ResendNotifier implements Notifier {
  private client(reference: string): Resend | null {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.info('[resend] RESEND_API_KEY not set — skipping email for booking', reference);
      return null;
    }
    return new Resend(apiKey);
  }

  /** Resend answers a refused email with an error instead of throwing, so say it in the log (never the address). */
  private async send(resend: Resend, reference: string, to: string, subject: string, html: string): Promise<void> {
    const result = await resend.emails.send({ from: env.resendFrom, to, subject, html, text: plainText(html) });
    if (result?.error) console.error('[resend] email refused for booking', reference, '-', result.error.message);
  }

  async sendBookingConfirmation(c: BookingConfirmation): Promise<void> {
    const resend = this.client(c.reference);
    if (!resend || !c.customerEmail) return; // email optional
    await this.send(resend, c.reference, c.customerEmail, `You're booked in: ${c.whenLabel}`, confirmationHtml(c));
  }

  async sendBookingCancelled(c: BookingChange): Promise<void> {
    await this.sendChange(c, 'cancelled');
  }

  async sendBookingRescheduled(c: BookingChange): Promise<void> {
    await this.sendChange(c, 'rescheduled');
  }

  private async sendChange(c: BookingChange, kind: 'cancelled' | 'rescheduled'): Promise<void> {
    const resend = this.client(c.reference);
    if (!resend) return;
    const sends: Promise<unknown>[] = [];
    if (c.customerEmail) {
      sends.push(this.send(resend, c.reference, c.customerEmail, kind === 'rescheduled'
        ? `Your booking has moved to ${c.newWhenLabel}` : `Your booking is cancelled: ${c.whenLabel}`, changeHtml(c)));
    }
    const { email: salon } = await getAlertTargets();
    if (salon) {
      sends.push(this.send(resend, c.reference, salon, `Booking ${kind === 'rescheduled' ? 'moved' : 'cancelled'}: ${c.customerName}, ${c.newWhenLabel ?? c.whenLabel}`, salonChangeHtml(c)));
    }
    await Promise.allSettled(sends);
  }
}
