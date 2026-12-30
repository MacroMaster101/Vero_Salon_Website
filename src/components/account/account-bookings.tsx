'use client';
import { useEffect, useState } from 'react';
import { listMyBookings } from '@/app/account/booking-actions';
import { BookingsList, type AccountBooking } from '@/app/account/bookings-list';
import { t } from '@/lib/i18n/translations';

/** The visits of whoever is signed in, fetched each time they are opened. */
export function AccountBookings({ locale }: { locale: string }) {
  const [rows, setRows] = useState<AccountBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    listMyBookings().then((res) => {
      if (!alive) return;
      if (res.ok) setRows(res.bookings);
      else setError(res.message);
    }, () => { if (alive) setError("We couldn't load your bookings. Check your internet."); });
    return () => { alive = false; };
  }, []);

  if (error) return <p className="vacc__note is-bad" role="alert">{t(error, locale)}</p>;
  if (!rows) return <div className="vacc-wait" role="status" aria-label={t('Loading your bookings…', locale)}><i /><i /></div>;
  return <BookingsList bookings={rows} locale={locale} />;
}
