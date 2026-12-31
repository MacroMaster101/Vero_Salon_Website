'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { bookHref, useBookingEnabled, useBookingPaused } from '@/components/booking/booking-provider';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { t } from '@/lib/i18n/translations';

const VARIANT_CLASS: Record<string, string> = {
  primary: 'home-btn home-btn--primary',
  ghost: 'home-btn home-btn--ghost',
  light: 'home-btn home-btn--light',
  bar: 'home-btn home-btn--primary home-mobile-book',
};

/**
 * A link that books. While online booking is closed (Admin → Web settings) it
 * opens WhatsApp instead, with what they were about to book already typed.
 */
export function BookLink({ slugs = [], names = [], stylist, className, icon, iconSize = 17, pausedText, children }: {
  slugs?: string[]; /** the services' names, for the message */ names?: string[];
  stylist?: { slug: string; name: string }; className?: string;
  icon?: ReactNode; iconSize?: number; /** the words while paused, when the usual ones promise a booking page */ pausedText?: string;
  children: ReactNode;
}) {
  const paused = useBookingPaused();
  if (!paused) return <Link href={bookHref(slugs, stylist?.slug)} className={className}>{icon}{children}</Link>;
  const { number, locale } = paused;
  const text = [
    stylist ? t("Hi Vero Salon, I'd like to book with {name}.", locale).replace('{name}', stylist.name) : t("Hi Vero Salon, I'd like to book an appointment!", locale),
    names.length ? `${t('Services', locale)}: ${names.map((n) => t(n, locale)).join(', ')}` : '',
  ].filter(Boolean).join('\n');
  return (
    <a href={`https://wa.me/${number}?text=${encodeURIComponent(text)}`} className={className} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon size={iconSize} />{pausedText ? t(pausedText, locale) : children}
    </a>
  );
}

export function BookButton({ variant = 'primary', className = '', icon, iconSize, children }: {
  variant?: 'primary' | 'ghost' | 'light' | 'bar';
  className?: string; icon?: ReactNode; iconSize?: number;
  children: ReactNode;
}) {
  if (!useBookingEnabled()) return null;
  return <BookLink className={`${VARIANT_CLASS[variant]} ${className}`.trim()} icon={icon} iconSize={iconSize}>{children}</BookLink>;
}
