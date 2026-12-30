/* What floats around the hero portrait. Four salon tools in a ring: the dryer and
   scissors behind it at the top, turned towards the hair, and the clippers and comb
   over the arch's edges at the sides. Low by the shoulders, where no face ever is,
   two cards with facts shown elsewhere on the page too. All decorative, so hidden
   from screen readers. Places: motion-kit.css. */
import Image from 'next/image';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';

type Props = { id: string; w: number; h: number; float: string };
const Tool = ({ id, w, h, float }: Props) => (
  <span className={`ht ht--${id} ${float}`}><Image src={`/images/hero-tools/${id}.webp`} alt="" width={w} height={h} sizes="(max-width: 1023px) 120px, max(200px, 10vw)" /></span>
);

export function HeroFloats({ canBook, locale }: { /** online booking is open right now */ canBook: boolean; locale: string }) {
  return <>
    <div className="hero-floats hero-floats--back" aria-hidden="true">
      <Tool id="dryer" w={526} h={531} float="float-slow" />
      <Tool id="scissors" w={513} h={477} float="float-med float-delay-1" />
    </div>
    <div className="hero-floats hero-floats--front" aria-hidden="true">
      <Tool id="clippers" w={441} h={554} float="float-med float-delay-3" />
      <Tool id="comb" w={519} h={472} float="float-slow float-delay-2" />
      {canBook && <div className="fc fc--dark fc--booking float-med">
        <span className="fc__icon fc__icon--accent"><Icon name="calendar" size={16} /></span>
        <span><b>{t('Online booking', locale)}</b><small>{t('Pasyala', locale)}</small></span>
      </div>}
      <div className="fc fc--light fc--pill fc--walkin float-med float-delay-3">
        <span className="fc__live" />{/* the full Sinhala phrase is long enough to cover the portrait */}
        {t(locale === 'si' ? 'Just walk in' : 'Walk-ins welcome', locale)}
      </div>
    </div>
  </>;
}
