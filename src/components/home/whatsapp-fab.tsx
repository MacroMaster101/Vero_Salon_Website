'use client';
import { useSalon } from '@/components/site/salon-choice';
import { whatsappNumber } from '@/lib/whatsapp';
import { t } from '@/lib/i18n/translations';
import { WhatsAppIcon } from '@/components/ui/brand-icons';

/** Floating "chat on WhatsApp" button, pinned bottom-right on the public site. It writes to the salon they chose. */
export function WhatsAppFab({ phone, locale }: { phone: string; locale: string }) {
  const { salon } = useSalon();
  const number = whatsappNumber(salon?.phone ?? phone);
  if (!number) return null;
  const text = encodeURIComponent(t("Hi Vero Salon, I'd like to book an appointment!", locale));
  const label = t('Message on WhatsApp', locale);
  return (
    <a
      className="wa-fab"
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <span className="wa-fab__pulse" aria-hidden="true" />
      <span className="wa-fab__label" aria-hidden="true">{label}</span>
      <WhatsAppIcon />
    </a>
  );
}
