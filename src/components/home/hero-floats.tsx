/* Small cards floating around the hero portrait, in two layers: a soft,
   slightly blurred back layer behind the portrait (placed clear of the heads)
   and a sharp front layer. Each bobs at its own pace (float-* in motion-kit.css).
   Only true facts from the site: the hair price comes from the price list,
   the rest is shown elsewhere on the page too. Decorative copies of that
   information, so hidden from screen readers. Positions: motion-kit.css. */
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';

export function HeroFloats({ locale, hairFrom, googleRating }: { locale: string; hairFrom: string | null; googleRating?: string }) {
  return <>
    <div className="hero-floats hero-floats--back" aria-hidden="true">
      {googleRating && <div className="fc fc--light fc--rating float-slow float-delay-1">
        <span className="fc__stars">★★★★★</span>
        <span className="fc__big">{googleRating}</span>
        <span className="fc__small">{t('Google rating', locale)}</span>
      </div>}
      <div className="fc fc--dark fc--booking float-drift float-delay-2">
        <span className="fc__icon"><Icon name="calendar" size={16} /></span>
        <span><b>{t('Online booking', locale)}</b><small>{t('Pasyala', locale)}</small></span>
      </div>
    </div>
    <div className="hero-floats hero-floats--front" aria-hidden="true">
      {hairFrom && <div className="fc fc--dark fc--price float-med">
        <span className="fc__icon fc__icon--accent"><Icon name="scissors" size={16} /></span>
        <span><b>{t('Hair & styling', locale)}</b><small>{t('From {price}', locale).replace('{price}', hairFrom)}</small></span>
      </div>}
      <div className="fc fc--light fc--pill fc--walkin float-med float-delay-3">
        <span className="fc__live" />{/* the full Sinhala phrase is long enough to cover the portrait */}
        {t(locale === 'si' ? 'Just walk in' : 'Walk-ins welcome', locale)}
      </div>
    </div>
  </>;
}
