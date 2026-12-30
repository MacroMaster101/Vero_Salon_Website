import type { CSSProperties } from 'react';
import { HAIR } from '@/components/ui/drawn-face';
import { GuestBack, GuestHead, type Guest } from './drawn-guest';
import { LiveScene } from './live-scene';

/**
 * Drawn guests who pop up from behind the footer on the Reviews page, each
 * holding up a gold star. They wave in turn and jump when pointed at.
 * Decoration only. Styles: reviews-page.css (.vcrowd).
 */
const { LONG, BOB, BUN, SIDE, MIDDLE, QUIFF, CURLS, FRINGE } = HAIR;

const GUESTS: Guest[] = [
  { skin: '#cf9674', shade: '#b9805f', shirt: '#e39a2d', hair: '#6a3a2c', back: BOB, front: MIDDLE, size: .94, lip: '#a3302f' },
  { skin: '#b07750', shade: '#94603f', shirt: '#c81e2b', hair: '#4b322b', front: QUIFF, size: 1.04, extra: 'beard', flip: true },
  { skin: '#d6a07c', shade: '#bd8663', shirt: '#2f7f79', hair: '#5b382c', front: FRINGE, size: .76, flip: true },
  { skin: '#c98d68', shade: '#b17753', shirt: '#f0dfd0', hair: '#5a2a24', back: LONG, front: SIDE, size: 1.06, lip: '#a3302f', extra: 'flower' },
  { skin: '#a56e4b', shade: '#8a583a', shirt: '#5d7186', hair: '#4a3029', front: CURLS, size: 1, extra: 'tash' },
  { skin: '#d6a07c', shade: '#bd8663', shirt: '#ef8f86', hair: '#6a3a2c', front: FRINGE, size: .74, extra: 'ties', flip: true },
  { skin: '#c08562', shade: '#a86f4d', shirt: '#8f2733', hair: '#b9b2ad', back: BUN, front: MIDDLE, size: .95, lip: '#a3302f', extra: 'glasses' },
];

const STAR = 'M0-46L13.5-16.5L45-13.5L21 8L28.5 39.5L0 23L-28.5 39.5L-21 8L-45-13.5L-13.5-16.5Z';

function Person({ g }: { g: Guest }) {
  const turn = g.flip ? 'scale(-1 1)' : undefined;
  return (
    <svg viewBox="-150 10 300 330" aria-hidden="true">
      <g transform={turn}>
        <GuestBack g={g} />
        <path d="M-19 214H19V276Q0 292-19 276Z" fill={g.shade} />
        <path d="M-96 360C-100 304-64 284-20 272Q0 286 20 272C64 284 100 304 96 360Z" fill={g.shirt} />
        <GuestHead g={g} />
        <g className="vcrowd__arm">
          <path d="M-78 318L-104 226L-104 158" fill="none" stroke={g.skin} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-78 318L-96 254" stroke={g.shirt} strokeWidth="36" strokeLinecap="round" />
          <g transform="translate(-104 92)"><path className="vcrowd__star" d={STAR} fill="#f5a524" stroke="#f5a524" strokeWidth="12" strokeLinejoin="round" /></g>
          <path d="M-116 134v22M-105 130v24M-94 134v22" stroke={g.skin} strokeWidth="11" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

/** They come up when reached, and rest while out of sight. */
export function StarCrowd() {
  return (
    <LiveScene className="vcrowd">
      {GUESTS.map((g, i) => <span key={i} style={{ '--i': i, '--s': g.size } as CSSProperties}><span><Person g={g} /></span></span>)}
    </LiveScene>
  );
}
