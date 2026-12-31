// The booking emails (confirmed, moved, cancelled, and the salon's own alert) as
// HTML. Pure templating: no sending here (see ./resend). The look is ./email-layout.
import type { BookingConfirmation, BookingChange } from './types';
import { money } from '@/lib/format';
import { button, EMAIL_SITE, emailPage, esc, small, text, ticket } from './email-layout';

const firstName = (name: string) => esc(name.trim().split(/\s+/)[0] ?? '');
const details = (c: BookingChange): [string, string][] => [
  ['Service', esc(c.serviceName)],
  ['Stylist', esc(c.stylistName)],
  ['Reference', esc(c.reference)],
];

export function confirmationHtml(c: BookingConfirmation): string {
  return emailPage({
    phone: true,
    title: `You're booked in, ${firstName(c.customerName)}`,
    preview: `${esc(c.whenLabel)}, ${esc(c.serviceName)}`,
    body: text('See you soon.')
      + ticket({
        label: 'Your appointment', when: esc(c.whenLabel), rows: [
          ['Service', esc(c.serviceName)],
          ['Stylist', esc(c.stylistName)],
          ['Takes about', `${c.durationMin} min`],
          ['Pay at the salon', money(c.priceLkr)],
          ['Reference', esc(c.reference)],
        ],
      })
      + button(`${EMAIL_SITE}/visit`, 'Find the salon')
      + small('Need to change it? Call us. Cancelling is free up to 2 hours before.'),
  });
}

/** To the customer, when their booking is moved or cancelled. */
export function changeHtml(c: BookingChange): string {
  const first = firstName(c.customerName);
  if (c.newWhenLabel) {
    return emailPage({
      phone: true,
      title: `Your booking has moved, ${first}`,
      preview: `New time: ${esc(c.newWhenLabel)}`,
      body: text('See you then.')
        + ticket({ label: 'New time', when: esc(c.newWhenLabel), was: esc(c.whenLabel), rows: details(c) })
        + button(`${EMAIL_SITE}/visit`, 'Find the salon')
        + small(`If that doesn't suit you, call us and we'll find another time.`),
    });
  }
  return emailPage({
    phone: true,
    title: `Your booking is cancelled, ${first}`,
    preview: `${esc(c.whenLabel)}, ${esc(c.serviceName)}`,
    body: text('There is nothing to pay.')
      + ticket({ label: 'Was booked for', when: esc(c.whenLabel), struck: true, rows: details(c) })
      + button(`${EMAIL_SITE}/book`, 'Book another time')
      + small("If you didn't expect this, call us."),
  });
}

/** To the salon's own inbox, with the customer's number ready to call. */
export function salonChangeHtml(c: BookingChange): string {
  const moved = c.newWhenLabel;
  const phone = c.customerPhone.replace(/[^\d+]/g, '');
  return emailPage({
    title: moved ? 'Booking moved' : 'Booking cancelled',
    preview: `${esc(c.customerName)}, ${esc(moved ?? c.whenLabel)}`,
    body: text(moved ? 'The old time is free again.' : 'The time is free again.')
      + ticket({
        label: moved ? 'New time' : 'Was booked for', when: esc(moved ?? c.whenLabel), was: moved ? esc(c.whenLabel) : undefined, struck: !moved,
        rows: [['Customer', esc(c.customerName)], ['Phone', esc(c.customerPhone)], ...details(c)],
      })
      + (phone ? button(`tel:${phone}`, 'Call the customer') : ''),
  });
}
