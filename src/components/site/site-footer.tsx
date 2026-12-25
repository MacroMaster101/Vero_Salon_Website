import Link from 'next/link';
import type { ContactContent } from '@/lib/content/blocks';
import { SITE_NAVIGATION } from '@/lib/site-navigation';
import { locationDirections, salonLocations } from '@/lib/salon-locations';
import { t } from '@/lib/i18n/translations';
import { LogoIcon } from '@/components/ui/logo-icon';
import { FacebookIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';

const tel = (phone: string) => `tel:${phone.replace(/\s/g, '')}`;

/* Site footer: brand, every page, the hours, and how to reach each salon.
   A giant "VERO" stands behind the details (one line; on phones two, "VE" over
   "RO", so it stays big); its letters rise into place as the footer scrolls in. Styles: footer.css.
   (`home-foot` and `home-foot__bottom` are also read by not-found.css and
   motion-effects.tsx, which lifts the WhatsApp button above the bottom line.) */
export function SiteFooter({ contact, locale }: { contact: ContactContent; locale: string }) {
  return (
    <footer className="home-foot">
      <div className="vfoot__word" aria-hidden="true">
        <span>{['V', 'E', 'R', 'O'].map((letter, i) => <i key={letter} style={{ ['--i' as string]: i }}>{letter}</i>)}</span>
      </div>
      <div className="home-wrap vfoot">
        <div className="vfoot__grid">
          <div className="vfoot__brand">
            <Link className="home-brand" href="/" aria-label={t('Vero Salon home', locale)}>
              <span className="home-brand__mark" aria-hidden="true"><LogoIcon /></span>
              <span className="home-brand__name"><b>Vero Salon</b></span>
            </Link>
            <p>{t(contact.footerBlurb, locale)}</p>
            {contact.facebookUrl && (
              <a className="vfoot__social" href={contact.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label={t('Facebook', locale)} title={t('Facebook', locale)}><FacebookIcon size={18} /></a>
            )}
          </div>

          <nav className="vfoot__pages" aria-label={t('Salon', locale)}>
            <h3>{t('Salon', locale)}</h3>
            <ul>{SITE_NAVIGATION.map((item) => <li key={item.id}><Link href={item.href}>{t(item.label, locale)}</Link></li>)}</ul>
          </nav>

          <div className="vfoot__hours">
            <h3>{t('Hours', locale)}</h3>
            <ul>
              <li>{t('Open daily', locale)}</li>
              <li>{t('10 AM – midnight', locale)}</li>
              <li>{t('Walk-ins welcome', locale)}</li>
            </ul>
          </div>

          {salonLocations(contact).map((salon) => (
            <div key={salon.id} className="vfoot__salon">
              <h3>{t(salon.name, locale)}</h3>
              <ul>
                <li>{t(salon.address, locale)}</li>
                <li><a href={tel(salon.phone)}>{salon.phone}</a></li>
                {salon.id === 'pasyala' && contact.phoneOther && <li><a href={tel(contact.phoneOther)}>{contact.phoneOther}</a></li>}
                <li><a className="vfoot__go" href={locationDirections(salon)} target="_blank" rel="noopener noreferrer" aria-label={`${t('Directions', locale)}: ${t(salon.name, locale)}`}><Icon name="pin" size={15} />{t('Directions', locale)}</a></li>
              </ul>
            </div>
          ))}
        </div>

        <div className="home-foot__bottom">
          <span>© {new Date().getFullYear()} Vero Salon Unisex. {t('All rights reserved.', locale)}</span>
          <span className="vfoot__legal"><Link href="/privacy">{t('Privacy', locale)}</Link><Link href="/terms">{t('Terms', locale)}</Link></span>
        </div>
      </div>
    </footer>
  );
}
