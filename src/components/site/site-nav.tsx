'use client';
import { useEffect, useId, useRef, useState, type FocusEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useActiveSection } from '@/components/site/use-active-section';
import { useLocale } from '@/lib/i18n/locale-context';
import { t } from '@/lib/i18n/translations';
import { isMenuGroupActive, siteMenu, type MenuCategory, type MenuGroup } from '@/lib/site-navigation';
import { Icon } from '@/components/ui/icon';

/** One dropdown: the links, beside a photo that follows the link being pointed at. */
function Dropdown({ group, active, path, locale }: { group: MenuGroup; active: boolean; path: string; locale: string }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(0);
  const [loaded, setLoaded] = useState(false); // photos load on the first open, not with the page
  const root = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const id = useId();

  // centred under its button, then moved sideways just enough to stay inside the window
  const place = () => {
    const item = root.current?.getBoundingClientRect();
    if (!item || !panel.current) return;
    const half = panel.current.offsetWidth / 2, centre = item.left + item.width / 2, room = document.documentElement.clientWidth - 12;
    panel.current.style.setProperty('--nudge', `${Math.max(12 - (centre - half), 0) + Math.min(room - (centre + half), 0)}px`);
  };
  // a mouse opens it by hovering, so its click must not close it; a tap toggles
  const pointer = useRef('');
  const show = () => { window.clearTimeout(timer.current); place(); setLoaded(true); setOpen(true); };
  const hide = () => { window.clearTimeout(timer.current); setOpen(false); };
  // a mouse may cut the corner on its way to the panel, so closing waits a moment
  const onLeave = (e: PointerEvent) => { if (e.pointerType === 'mouse') timer.current = window.setTimeout(() => setOpen(false), 160); };
  const onBlur = (e: FocusEvent) => { if (!root.current?.contains(e.relatedTarget as Node | null)) hide(); };

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <li ref={root} className={`vnav__item${open ? ' is-open' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(); }} onPointerLeave={onLeave} onBlur={onBlur}>
      <button ref={trigger} type="button" className={`vnav__top${active ? ' is-active' : ''}`} aria-expanded={open} aria-controls={id} onPointerDown={(e) => { pointer.current = e.pointerType; }} onClick={() => (open && (pointer.current !== 'mouse' || !root.current?.matches(':hover')) ? hide() : show())}>
        {t(group.label, locale)}<Icon name="chevron" size={13} className="vnav__chev" />
      </button>
      <div ref={panel} id={id} className="vnav__panel" inert={!open}>
        <div className="vnav__side">
          <div className="vnav__photo" aria-hidden="true">
            {loaded && group.links.map((link, i) => <Image key={link.href} src={link.photo} alt="" fill sizes="max(320px, 17vw)" quality={75} className={i === shown ? 'is-on' : undefined} />)}
          </div>
          {group.id === 'services' && <p className="vnav__walk"><Icon name="people" size={18} /><span><b>{t('Walk in any day', locale)}</b>{t('10 AM to midnight, no booking needed', locale)}</span></p>}
        </div>
        <ul>
          {group.links.map((link, i) => (
            <li key={link.href}>
              <Link href={link.href} aria-current={link.href === path ? 'page' : undefined} onPointerEnter={() => setShown(i)} onFocus={() => setShown(i)} onClick={hide}>
                <span className="vnav__ic" aria-hidden="true"><Icon name={link.icon} size={17} /></span>
                <span><b>{t(link.label, locale)}</b><small>{t(link.note, locale)}</small></span>
              </Link>
            </li>
          ))}
          {group.id === 'services' && <li className="vnav__all"><Link href={group.href} onClick={hide}>{t('All services and prices', locale)}<Icon name="chevron" size={14} /></Link></li>}
        </ul>
      </div>
    </li>
  );
}

/** Desktop menu (1024px and up). Phones and tablets get site-menu.tsx. Styles: nav.css. */
export function PublicNavigation({ categories }: { categories: MenuCategory[] }) {
  const path = usePathname();
  const locale = useLocale();
  const section = useActiveSection(path);
  return (
    <nav className="vnav" aria-label={t('Primary navigation', locale)}>
      <ul>
        {siteMenu(categories).map((group) => {
          const active = isMenuGroupActive(group, path, section);
          return group.links.length
            ? <Dropdown key={group.id} group={group} active={active} path={path} locale={locale} />
            : <li key={group.id} className="vnav__item"><Link href={group.href} className={`vnav__top${active ? ' is-active' : ''}`} aria-current={group.href === path ? 'page' : undefined}>{t(group.label, locale)}</Link></li>;
        })}
      </ul>
    </nav>
  );
}
