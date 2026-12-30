'use client';

import Link from 'next/link';
import { bookHref, useBookingEnabled } from '@/components/booking/booking-provider';

const VARIANT_CLASS: Record<string, string> = {
  primary: 'home-btn home-btn--primary',
  ghost: 'home-btn home-btn--ghost',
  light: 'home-btn home-btn--light',
  bar: 'home-btn home-btn--primary home-mobile-book',
};

export function BookButton({
  variant = 'primary',
  className = '',
  children,
}: {
  variant?: 'primary' | 'ghost' | 'light' | 'bar';
  className?: string;
  children: React.ReactNode;
}) {
  if (!useBookingEnabled()) return null;
  return (
    <Link href={bookHref()} className={`${VARIANT_CLASS[variant]} ${className}`.trim()}>
      {children}
    </Link>
  );
}
