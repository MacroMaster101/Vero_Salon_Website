'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { MouseEvent } from 'react';
import { LogoIcon } from '@/components/ui/logo-icon';

/** Logo and name, in the header and the footer. Always leads to the top of the
 *  home page: a link to the page you are already on keeps its scroll position,
 *  so there it scrolls up itself. */
export function BrandLink({ label }: { label: string }) {
  const path = usePathname();
  const onClick = (e: MouseEvent) => {
    if (path !== '/' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab or window
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' });
  };
  return (
    <Link className="home-brand" href="/" aria-label={label} onClick={onClick}>
      <span className="home-brand__mark" aria-hidden="true"><LogoIcon /></span>
      <span className="home-brand__name"><b>Vero Salon</b></span>
    </Link>
  );
}
