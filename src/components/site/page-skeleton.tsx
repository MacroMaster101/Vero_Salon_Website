'use client';
import { usePathname } from 'next/navigation';
import { LogoIcon } from '@/components/ui/logo-icon';
import { useLocale } from '@/lib/i18n/locale-context';
import { t } from '@/lib/i18n/translations';

type Shape = 'hero' | 'list' | 'wall' | 'split' | 'banner' | 'text' | 'panel';

const SHAPES: Record<string, Shape> = {
  '/': 'hero', '/bridal': 'hero', '/reviews': 'hero', '/services': 'list', '/lookbook': 'wall',
  '/stylists': 'split', '/visit': 'split', '/about': 'banner', '/privacy': 'text', '/terms': 'text',
};

const Rows = ({ count }: { count: number }) => <div className="sk__rows">{Array.from({ length: count }, (_, i) => <div key={i}><i /><i /></div>)}</div>;
const Title = () => <div className="sk__title"><i /><i /></div>;

function Body({ shape }: { shape: Shape }) {
  switch (shape) {
    case 'hero': return <><div className="sk__words"><Title /><i className="sk__line" /><i className="sk__line sk__line--short" /><div className="sk__btns"><i /><i /></div></div><i className="sk__photo" /></>;
    case 'list': return <><Title /><div className="sk__cards"><i /><i /><i /><i /></div><Rows count={6} /></>;
    case 'wall': return <><div className="sk__words"><Title /><i className="sk__line" /><i className="sk__photo" /></div><i className="sk__photo" /><i className="sk__photo" /></>;
    case 'split': return <><Title /><i className="sk__photo" /><Rows count={5} /></>;
    case 'banner': return <><Title /><i className="sk__photo" /></>;
    default: return <><Title /><Rows count={6} /></>;
  }
}

/** Grey outline of the page being opened, shown while its data loads. */
export function PageSkeleton() {
  const path = usePathname();
  const locale = useLocale();
  const shape = SHAPES[path] ?? 'text';
  return <div className={`home-wrap sk sk--${shape}`} role="status" aria-label={t('Loading', locale)}><Body shape={shape} /></div>;
}

/** The same for a page inside the admin, owner and staff dashboards. */
export function PanelSkeleton() {
  const locale = useLocale();
  return <div className="sk sk--panel" role="status" aria-label={t('Loading', locale)}><Body shape="panel" /></div>;
}

/** First load, before the header has arrived: the outline of the whole screen. */
export function SiteSkeleton() {
  const path = usePathname();
  if (/^\/(admin|owner|staff)(\/|$)/.test(path)) return <div className="sk-dash"><div className="sk sk-dash__side" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div><PanelSkeleton /></div>;
  // sign-in pages bring their own (auth-loading.tsx)
  if (!(path in SHAPES)) return null;
  return (
    <div className="home home--studio">
      <div className="home-wrap sk-bar" aria-hidden="true">
        <span className="home-brand"><span className="home-brand__mark"><LogoIcon /></span><span className="home-brand__name"><b>Vero Salon</b></span></span>
        <span className="sk sk-bar__nav"><i /><i /><i /><i /></span>
        <span className="sk sk-bar__acts"><i /><i /></span>
      </div>
      <PageSkeleton />
    </div>
  );
}
