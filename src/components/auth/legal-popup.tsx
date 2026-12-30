'use client';
import { useEffect, useRef } from 'react';
import { LegalDate, LegalSheet } from '@/components/site/legal-page';
import type { LegalText } from '@/components/site/legal-text';
import { Icon } from '@/components/ui/icon';
import { t } from '@/lib/i18n/translations';

/** Terms or Privacy over the sign-up form, so nothing they typed is lost. Styles: legal-pages.css. */
export function LegalPopup({ text, locale, onClose }: { text: LegalText; locale: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  return (
    <dialog ref={dialog} className="vlegal-pop" aria-label={t(text.title, locale)} onClose={(e) => { e.stopPropagation(); onClose(); }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <header>
        <h1>{t(text.title, locale)}</h1>
        <button type="button" className="vauth-pop__x" aria-label={t('Close', locale)} onClick={onClose}><Icon name="xmark" size={18} /></button>
      </header>
      <div className="vlegal-pop__text" tabIndex={0}><LegalDate text={text} locale={locale} /><LegalSheet text={text} locale={locale} ids={false} /></div>
      <footer>
        <a href={text.href} target="_blank" rel="noopener">{t('Open in a new tab', locale)}</a>
        <button type="button" className="btn btn--primary" onClick={onClose}>{t('Back to sign up', locale)}</button>
      </footer>
    </dialog>
  );
}
