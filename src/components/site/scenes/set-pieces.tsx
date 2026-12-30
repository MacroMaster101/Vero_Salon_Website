import type { ReactNode } from 'react';
import { Shop } from '@/components/booking/salon-street';
import { round } from './drawn-guest';

/* What the scenes stand on and beside. Styles: footer-scenes.css (.fs-*). */

/** The ground, bent round the footer's corners; `line` runs along its edge or middle. */
export const Ground = ({ line = true }: { line?: boolean }) => <span className="fs-ground">{line && <i />}</span>;
export const Salon = ({ className = '' }: { className?: string }) => <div className={`fs-shop ${className}`}><Shop /></div>;
export const Tree = ({ children }: { children?: ReactNode }) => (
  <svg viewBox="0 0 100 150" className="fs-tree">
    <path d="M50 150V74M50 108L68 88M50 118L34 100" stroke="#7a4f2f" strokeWidth="8" {...round} />
    <g className="fs-leaves"><path d="M50 4C76 2 88 24 80 38C98 46 96 78 74 82C62 96 38 96 28 82C6 80 0 50 18 40C10 22 26 4 50 4Z" fill="#3f8a5a" /><path d="M30 34Q38 18 54 20M26 62Q40 72 58 64" stroke="#5fa56b" strokeWidth="6" {...round} />{children}</g>
  </svg>
);
