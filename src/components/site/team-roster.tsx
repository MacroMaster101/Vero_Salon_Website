'use client';
import { useState } from 'react';
import { BookButton } from '@/components/site/book-button';
import { ImgSlot } from '@/components/site/img-slot';
import { Icon } from '@/components/ui/icon';
import { stylistAvatarSrc } from '@/lib/stylist-card';
import type { Stylist } from '@/lib/supabase/types';
import { t } from '@/lib/i18n/translations';

type Place = 'all' | 'pasyala' | 'kaleliya';
const PLACES: { id: Place; label: string }[] = [{ id: 'all', label: 'Both salons' }, { id: 'pasyala', label: 'Pasyala' }, { id: 'kaleliya', label: 'Kaleliya' }];
const PLACE_LABEL: Record<string, string> = { pasyala: 'Pasyala', kaleliya: 'Kaleliya', both: 'Pasyala & Kaleliya' };

/**
 * The team as a list of big names beside one large portrait. Pointing at,
 * focusing or tapping a name brings that person forward: their photo, what
 * they do and how to see them. On phones each name opens with its own photo.
 * Styles: pages.css (.vteam).
 */
export function TeamRoster({ stylists, locale }: { stylists: Stylist[]; locale: string }) {
  const [place, setPlace] = useState<Place>('all');
  const [picked, setPicked] = useState<string | null>(null);
  const at = (s: Stylist) => s.location ?? 'pasyala';
  const shown = stylists.filter((s) => place === 'all' || at(s) === place || at(s) === 'both');
  const current = shown.find((s) => s.id === picked) ?? shown[0];

  return (
    <div className="vteam">
      <div className="vteam__stage" aria-hidden="true">
        {shown.map((s, i) => (
          <div key={s.id} className={s.id === current?.id ? 'is-on' : undefined}><ImgSlot src={stylistAvatarSrc(s)} alt="" priority={i === 0} sizes="(max-width: 1023px) 1px, 46vw" /></div>
        ))}
      </div>
      <div className="vteam__side">
        <div className="vteam__places" role="group" aria-label={t('Choose a salon', locale)}>
          {PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => { setPlace(p.id); setPicked(null); }}>{t(p.label, locale)}</button>)}
        </div>
        <ul>
          {shown.map((s) => {
            const on = s.id === current?.id;
            const rated = s.rating != null && s.rating_count > 0;
            return (
              <li key={s.id} className={on ? 'is-on' : undefined}>
                <button type="button" className="vteam__name" aria-expanded={on} aria-controls={`who-${s.id}`} onClick={() => setPicked(s.id)}
                  onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPicked(s.id); }}>
                  <b>{s.name}</b><span>{t(s.role, locale)}</span>
                </button>
                <div className="vteam__more" id={`who-${s.id}`} inert={!on}>
                  <div>
                    <div className="vteam__photo"><ImgSlot src={stylistAvatarSrc(s)} alt={s.name} sizes="(max-width: 1023px) 92vw, 1px" /></div>
                    <dl>
                      {s.tags.length > 0 && <div><dt>{t('Best at', locale)}</dt><dd>{s.tags.map((tag) => t(tag, locale)).join(', ')}</dd></div>}
                      <div><dt>{t('Works at', locale)}</dt><dd>{t(PLACE_LABEL[at(s)] ?? 'Pasyala', locale)}</dd></div>
                      {rated && <div><dt>{t('Rated', locale)}</dt><dd>{Number(s.rating).toFixed(1)} ★ ({s.rating_count})</dd></div>}
                    </dl>
                    {at(s) === 'kaleliya'
                      ? <p className="vteam__walk"><Icon name="people" size={17} />{t('Walk in at Kaleliya, no booking needed', locale)}</p>
                      : <BookButton>{t('Book a visit', locale)}</BookButton>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {shown.length === 0 && <p>{t('No stylists listed here yet.', locale)}</p>}
      </div>
    </div>
  );
}
