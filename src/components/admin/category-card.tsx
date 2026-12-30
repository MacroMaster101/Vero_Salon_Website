'use client';
import type { ReactNode } from 'react';
import { DragHandle } from '@/components/admin/drag-list';
import { CardImg } from '@/components/admin/media-card';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';

const FALLBACK = '/images/pages/svc-hair.webp';

/** A category as a big photo card that opens to what is inside it (services, photos).
    For use in a DragList. `mark`: the icon or small picture in its corner. */
export function CategoryCard({ name, image, mark, count, note, flag, openLabel, onOpen, children }: {
  name: string; image?: string | null; mark: ReactNode; count: string; note?: string;
  /** a word in the corner when customers don't see it; the photo turns grey */
  flag?: string; openLabel: string; onOpen: () => void;
  /** Edit and Delete */
  children: ReactNode;
}) {
  const tr = useT();
  return (
    <li className={`acat-card${flag ? ' is-hidden' : ''}`}>
      <button type="button" className="acat-card__media" onClick={onOpen} aria-label={`${tr('Open')} ${name}`}>
        <CardImg src={image || FALLBACK} fallbackSrc={FALLBACK} className="acat-card__img" />
        <span className="acat-card__shade" />
        <span className="acat-card__icon">{mark}</span>
        {flag && <span className="acat-card__flag">{tr(flag)}</span>}
        <span className="acat-card__title"><b>{tr(name)}</b><small>{count}</small></span>
      </button>
      <div className="acat-card__body">
        {note && <p>{tr(note)}</p>}
        <div className="acat-card__actions">
          <button type="button" className="btn btn--primary acat-openbtn" onClick={onOpen}>
            {tr(openLabel)}
          </button>
          {children}
        </div>
      </div>
      <DragHandle name={name} />
    </li>
  );
}

/** The top of an opened category, with the way back. */
export function CategoryHero({ name, image, mark, note, count, onBack }: {
  name: string; image?: string | null; mark: ReactNode; note: string; count: string; onBack: () => void;
}) {
  const tr = useT();
  return (
    <div className="acat-hero">
      <CardImg src={image || FALLBACK} fallbackSrc={FALLBACK} className="acat-hero__img" />
      <div className="acat-hero__shade" />
      <button type="button" className="acat-hero__back" onClick={onBack}><Icon name="arrowLeft" size={16} /> {tr('All categories')}</button>
      <div className="acat-hero__copy">
        <span className="acat-hero__icon">{mark}</span>
        <div><h2>{tr(name)}</h2><p>{tr(note)}</p></div>
        <span className="acat-hero__count">{count}</span>
      </div>
    </div>
  );
}
