import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/support';
import { LegalIndex } from './legal-index';
import { isPoint, type LegalText } from './legal-text';

/** The full text, a block per part. `ids` off where the page itself may be behind it. */
export const LegalSheet = ({ text, locale, ids = true }: { text: LegalText; locale: string; ids?: boolean }) => (
  <ol className="vlegal__sheet">
    {text.parts.map((p) => {
      const points = p.lines.filter(isPoint);
      return (
        <li key={p.id} id={ids ? p.id : undefined}>
          <h2><span aria-hidden="true"><Icon name={p.icon} size={24} /></span>{t(p.heading, locale)}</h2>
          <div lang="en">
            {p.lines.map((line, i) => !isPoint(line) && <p key={i}>{line}</p>)}
            {points.length > 0 && <dl>{points.map((x) => <div key={x.name}><dt>{x.name}</dt><dd>{x.text}</dd></div>)}</dl>}
          </div>
        </li>
      );
    })}
  </ol>
);

/** When it was changed, and in Sinhala that the English text is the one that applies. */
export const LegalDate = ({ text, locale }: { text: LegalText; locale: string }) => <>
  <small>{t('Last updated', locale)} <span lang="en">{text.updated}</span></small>
  {locale === 'si' && <small>{t('The full text below is in English, which is the version that applies.', locale)}</small>}
</>;

/** Privacy and Terms: the short version on top (children), then the contents beside the full text.
 *  Styles: legal-pages.css. */
export function LegalPage({ text, lead, ask, other, action, locale, children }: {
  text: LegalText; lead: string; /** the line beside the phone number */ ask: string; other: LegalText; action?: ReactNode; locale: string; children: ReactNode;
}) {
  return (
    <div className="vpage vlegal">
      <div className="home-wrap">
        <header className="vlegal__head">
          <div><h1>{t(text.title, locale)}</h1><p>{t(lead, locale)}</p><LegalDate text={text} locale={locale} /></div>
          {children}
        </header>
        <div className="vlegal__body">
          <LegalIndex parts={text.parts.map(({ id, heading }) => ({ id, heading }))} />
          <LegalSheet text={text} locale={locale} />
        </div>
        <section className="vlegal__end" id="contact">
          <div><h2>{t('Questions?', locale)}</h2><p>{t(ask, locale)}</p></div>
          <a className="home-btn home-btn--primary" href="tel:0773699620"><Icon name="phone" size={18} />077 369 9620</a>
          <a className="home-btn home-btn--ghost" href={SUPPORT_MAILTO}><Icon name="mail" size={18} />{SUPPORT_EMAIL}</a>
          {action}
          <Link className="home-btn home-btn--ghost" href={other.href}>{t(other.title, locale)}</Link>
        </section>
      </div>
    </div>
  );
}
