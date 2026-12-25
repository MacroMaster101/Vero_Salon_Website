'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useBooking } from '@/components/booking/booking-provider';
import { ImgSlot } from '@/components/site/img-slot';
import { Icon } from '@/components/ui/icon';
import { audienceOf, type Audience } from '@/lib/service-audience';
import { servicePhoto } from '@/lib/service-photo';
import { money } from '@/lib/format';
import { t } from '@/lib/i18n/translations';
import type { Service, ServiceCategoryRow } from '@/lib/supabase/types';

const AUDIENCES: { id: Audience; label: string }[] = [{ id: 'both', label: 'Everyone' }, { id: 'him', label: 'For him' }, { id: 'her', label: 'For her' }];

const photoOf = (s: Service) => { const p = servicePhoto(s); return p.type === 'img' ? p.src : ''; };

function duration(min: number, locale: string) {
  const h = Math.floor(min / 60), m = min % 60;
  return [h ? `${h} ${t('h', locale)}` : '', m ? `${m} ${t('min', locale)}` : ''].filter(Boolean).join(' ');
}

/**
 * The price list. Photo cards choose the category (/services?c=hair, so the
 * menu can link to one); a search looks through all of them. Tapping a service
 * adds it to "Your visit", which totals the price and time and opens the
 * booking with those services already picked. On desktop a photo beside the
 * list follows the service being pointed at; on phones the visit is a bar at
 * the bottom of the screen. Styles: pages.css (.vprice).
 */
export function PriceList({ services, categories, phone, locale }: { services: Service[]; categories: ServiceCategoryRow[]; phone: string; locale: string }) {
  const { openBookingWith, enabled } = useBooking();
  const [query, setQuery] = useState('');
  const [aud, setAud] = useState<Audience>('both');
  const [picked, setPicked] = useState<string[]>([]);
  const [pointed, setPointed] = useState<string | null>(null);
  const wanted = useSearchParams().get('c');
  const searching = query.trim() !== '';

  const groups = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return categories.filter((c) => c.is_active).map((c) => ({
      ...c,
      items: services.filter((s) => s.category === c.slug
        && (aud === 'both' || audienceOf(s) === 'both' || audienceOf(s) === aud)
        && `${s.name} ${s.description ?? ''} ${t(s.name, locale)} ${t(s.description ?? '', locale)}`.toLocaleLowerCase().includes(q)),
    })).filter((c) => c.items.length > 0);
  }, [categories, services, aud, query, locale]);

  // every category with something in it gets a card; a filter that empties one leaves the card in place
  const cards = categories.filter((c) => c.is_active).map((c) => {
    const all = services.filter((s) => s.category === c.slug);
    return { ...c, count: all.length, from: Math.min(...all.map((s) => s.price_lkr)), photo: c.image_url || (all[0] ? photoOf(all[0]) : '') };
  }).filter((c) => c.count > 0);
  const current = cards.find((c) => c.slug === wanted)?.slug ?? cards[0]?.slug;
  const visible = searching ? groups : groups.filter((g) => g.slug === current);

  const chosen = picked.map((id) => services.find((s) => s.id === id)).filter((s): s is Service => !!s);
  const total = chosen.reduce((n, s) => n + s.price_lkr, 0);
  const minutes = chosen.reduce((n, s) => n + s.duration_min, 0);
  const toggle = (id: string) => setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const shown = services.find((s) => s.id === pointed) ?? chosen.at(-1) ?? visible[0]?.items[0] ?? services[0];

  return (
    <div className={`vprice${chosen.length ? ' has-visit' : ''}`}>
      <nav className="vprice__cats" aria-label={t('Service category', locale)}>
        {cards.map((c) => {
          const on = !searching && c.slug === current;
          return (
            <Link key={c.slug} href={`/services?c=${c.slug}`} scroll={false} replace className={on ? 'is-on' : undefined} aria-current={on ? 'true' : undefined} onClick={() => { setQuery(''); setPointed(null); }}>
              <span className="vprice__cat-photo" aria-hidden="true"><ImgSlot src={c.photo} alt="" priority sizes="(max-width: 767px) 46vw, 200px" /></span>
              <span><b>{t(c.name, locale)}</b><small>{t('From {price}', locale).replace('{price}', money(c.from))}</small></span>
            </Link>
          );
        })}
      </nav>

      <div className="vprice__tools">
        <label className="vprice__search">
          <span className="sr-only">{t('Find a service', locale)}</span><Icon name="search" size={18} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search cuts, colour, care…', locale)} />
        </label>
        <div className="vprice__aud" role="group" aria-label={t('Who is this for', locale)}>
          {AUDIENCES.map((a) => <button key={a.id} type="button" aria-pressed={aud === a.id} onClick={() => setAud(a.id)}>{t(a.label, locale)}</button>)}
        </div>
      </div>

      <div className="vprice__list">
        {visible.map((g) => (
          <section key={g.slug} id={g.slug} className="vprice__group" aria-labelledby={`h-${g.slug}`}>
            <header><h2 id={`h-${g.slug}`}>{t(g.name, locale)}</h2>{g.note && <p>{t(g.note, locale)}</p>}</header>
            <ul>
              {g.items.map((s) => {
                const on = picked.includes(s.id);
                return (
                  <li key={s.id}>
                    <button type="button" className={`vprice__row${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(s.id)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPointed(s.id); }} onFocus={() => setPointed(s.id)}>
                      <span className="vprice__tick" aria-hidden="true"><Icon name={on ? 'check' : 'plus'} size={16} /></span>
                      <span className="vprice__name"><b>{t(s.name, locale)}</b>{s.description && <small>{t(s.description, locale)}</small>}</span>
                      <span className="vprice__cost"><b>{money(s.price_lkr)}</b><small>{duration(s.duration_min, locale)}</small></span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {g.slug === 'beauty' && <Link className="vprice__bridal" href="/bridal">{t('Getting married? See bride and groom', locale)}<Icon name="chevron" size={16} /></Link>}
          </section>
        ))}
        {visible.length === 0 && (
          <div className="vprice__none">
            <h2>{t('No services found', locale)}</h2>
            <p>{t('Try another word, or show everything again.', locale)}</p>
            <button type="button" className="home-btn home-btn--ghost" onClick={() => { setQuery(''); setAud('both'); }}>{t('Clear filters', locale)}</button>
          </div>
        )}
        <section className="vprice__walk">
          <div className="vprice__walk-photo"><ImgSlot src="/images/visit/walkin-m.webp" alt={t('A stylist welcoming a guest at the door', locale)} sizes="(max-width: 767px) 92vw, 260px" /></div>
          <div>
            <h2>{t('No booking? Just walk in', locale)}</h2>
            <p>{t('Every service here is also for walk-ins, at Pasyala and Kaleliya, any day from 10 AM to midnight.', locale)}</p>
            <Link className="home-btn home-btn--ghost" href="/visit"><Icon name="pin" size={16} />{t('Find a salon', locale)}</Link>
          </div>
        </section>
      </div>

      <aside className="vprice__side" aria-label={t('Your visit', locale)}>
        {shown && (
          <figure className="vprice__photo" aria-hidden="true" key={photoOf(shown)}>
            <ImgSlot src={photoOf(shown)} alt="" sizes="(max-width: 1199px) 1px, 380px" />
            <figcaption>{t(shown.name, locale)}</figcaption>
          </figure>
        )}
        <div className="vprice__visit">
          <h2>{t('Your visit', locale)}</h2>
          {chosen.length === 0 ? <p className="vprice__hint">{t('Tap any service to add it here and see your total.', locale)}</p> : (
            <ul>
              {chosen.map((s) => <li key={s.id}><span>{t(s.name, locale)}</span><b>{money(s.price_lkr)}</b><button type="button" onClick={() => toggle(s.id)} aria-label={`${t('Remove', locale)}: ${t(s.name, locale)}`}><Icon name="xmark" size={14} /></button></li>)}
            </ul>
          )}
          <div className="vprice__total" aria-live="polite">
            {chosen.length > 0 && <><span><b>{money(total)}</b><small>{t(chosen.length === 1 ? '{count} service' : '{count} services', locale).replace('{count}', String(chosen.length))}, {duration(minutes, locale)}</small></span></>}
            {enabled
              ? <button type="button" className="home-btn home-btn--primary" disabled={chosen.length === 0} onClick={() => openBookingWith(picked)}>{t('Book this visit', locale)}</button>
              : <a className="home-btn home-btn--ghost" href={`tel:${phone.replace(/\s/g, '')}`}><Icon name="phone" size={16} />{phone}</a>}
          </div>
          <p className="vprice__note">{t('Online booking is for Pasyala. You can also walk in at either salon.', locale)}</p>
        </div>
      </aside>
    </div>
  );
}
