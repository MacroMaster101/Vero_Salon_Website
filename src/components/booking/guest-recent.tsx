'use client';
import { useEffect, useState } from 'react';
import { readGuestBookings, type GuestBooking } from '@/lib/guest-bookings';
import { t } from '@/lib/i18n/translations';

/** Visits booked from this browser without an account (kept in localStorage, so read after mount). */
export function GuestRecentBookings({ locale = 'en' }: { locale?: string }) {
  const [bookings, setBookings] = useState<GuestBooking[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setBookings(readGuestBookings().slice(0, 3)); }, []);
  if (bookings.length === 0) return null;
  return (
    <section className="vbk__recent" aria-labelledby="vbk-recent">
      <h4 id="vbk-recent">{t('Your recent bookings', locale)}</h4>
      <ul>{bookings.map((b) => <li key={b.reference}><span><b>{b.serviceName}</b>{b.whenLabel}</span><small>{b.reference}</small></li>)}</ul>
    </section>
  );
}
