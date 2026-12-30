import { t } from './translations';

/** 90 → "1 h 30 min" */
export function durationLabel(min: number, locale: string): string {
  const h = Math.floor(min / 60), m = min % 60;
  return [h ? `${h} ${t('h', locale)}` : '', m ? `${m} ${t('min', locale)}` : ''].filter(Boolean).join(' ');
}
