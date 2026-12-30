'use client';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';

/** "View on site" in a desk page's header; only the icon on phones, where the title needs the room. */
export function SiteLink({ href }: { href: string }) {
  const tr = useT();
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" className="btn btn--ghost ahead__site" aria-label={tr('View on site')}>
      <Icon name="external" size={17} /><span>{tr('View on site')}</span>
    </Link>
  );
}
