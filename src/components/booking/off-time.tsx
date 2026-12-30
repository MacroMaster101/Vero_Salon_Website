import { minutesToLabel } from '@/lib/format';
import { t } from '@/lib/i18n/translations';

/** The part of a day when no visits are taken, in minutes from midnight. */
export type OffTime = { from: number; to: number };

/** "2 PM": the hour without ":00". */
export const shortTime = (minutes: number, locale: string) => minutesToLabel(minutes, locale).replace(':00', '');

/** A steaming cup: the salon is on its break. */
export function Cup({ size = 18 }: { size?: number }) {
  return (
    <svg className="offcup" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11h12v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" /><path d="M16 12h1.5a2.5 2.5 0 0 1 0 5H16" />
      <g><path d="M8 7.5c-1-1.2 1-2.2 0-3.5" /><path d="M12 7.5c-1-1.2 1-2.2 0-3.5" /></g>
    </svg>
  );
}

/** The salon's off time, shown between the times that can be booked. */
export function OffRow({ off, locale }: { off: OffTime; locale: string }) {
  return (
    <p className="offrow">
      <Cup size={20} />
      <b>{t('Off', locale)}</b>
      <span>{shortTime(off.from, locale)} – {shortTime(off.to, locale)}</span>
    </p>
  );
}
