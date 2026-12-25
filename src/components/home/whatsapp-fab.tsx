import { t } from '@/lib/i18n/translations';
import { WhatsAppIcon } from '@/components/ui/brand-icons';

// "077 369 9620" → "94773699620" (wa.me needs the country code, no "+" or "0").
export function whatsappNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9) return null;
  if (digits.startsWith('94')) return digits;
  return `94${digits.replace(/^0/, '')}`;
}

/** Floating "chat on WhatsApp" button, pinned bottom-right on the public site. */
export function WhatsAppFab({ phone, locale }: { phone: string; locale: string }) {
  const number = whatsappNumber(phone);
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
