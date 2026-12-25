'use client';

import { useEffect, useState } from 'react';
import { t } from '@/lib/i18n/translations';
import { isOpenAt } from '@/lib/availability';
import { OPENING_HOURS } from '@/lib/salon-content';

// "Open now" follows the walk-in opening hours, not the online-booking hours.
export function LiveStatus({ locale = 'en', closedDates = [] }: { locale?: string; closedDates?: string[] }) {
  const closed = closedDates.join();
  const [status, setStatus] = useState<'open' | 'closed' | 'loading'>('loading');

  useEffect(() => {
    const checkOpen = () => {
      // Get Sri Lanka time (UTC+5:30)
      const now = new Date();
      // UTC time
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      // Sri Lanka time is UTC + 5.5 hours
      const lkTime = new Date(utc + 3600000 * 5.5);
      
      const minutes = lkTime.getHours() * 60 + lkTime.getMinutes();

      const today = new Date(now.getTime() + 3600000 * 5.5).toISOString().slice(0, 10);
      // a closed day in admin wins over the usual hours
      if (isOpenAt(OPENING_HOURS, minutes) && !closed.split(',').includes(today)) {
        setStatus('open');
      } else {
        setStatus('closed');
      }
    };

    checkOpen();
    const interval = setInterval(checkOpen, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [closed]);

  if (status === 'loading') {
    return (
      <div className="live-status-badge live-status-badge--loading">
        <span className="live-status-dot" />
        <span>{t('Checking status...', locale)}</span>
      </div>
    );
  }

  if (status === 'open') {
    return (
      <div className="live-status-badge live-status-badge--open">
        <span className="live-status-dot" />
        <span>{t('Open now', locale)}</span>
      </div>
    );
  }

  return (
    <div className="live-status-badge live-status-badge--closed">
      <span className="live-status-dot" />
      <span>{t('Closed', locale)}</span>
    </div>
  );
}
