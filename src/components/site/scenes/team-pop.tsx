import type { CSSProperties } from 'react';
import { ToolArt } from '@/components/site/splash-tools';
import { TEAM } from './cast';
import { GuestBack, GuestHead, round } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground, Salon } from './set-pieces';

/**
 * Our stylists: guests sit in the salon's chairs on both sides of its door. Behind each,
 * their stylist pops up, throws a tool in the air, catches it and ducks again.
 * Decoration only. Styles and timing: footer-scenes.css (.vpop).
 */
function Station({ of: { stylist: g, guest, tool } }: { of: (typeof TEAM)[number] }) {
  return (
    <svg viewBox="-150 10 400 330">
      <g className="vpop__up">
        <GuestBack g={g} />
        <path d="M-19 214H19V276Q0 292-19 276Z" fill={g.shade} />
        <path d="M-96 360C-100 304-64 284-20 272Q0 286 20 272C64 284 100 304 96 360Z" fill={g.shirt} />
        <path d="M-34 276V322M34 276V322" stroke="#e8302a" strokeWidth="11" {...round} /><path d="M-46 318H46L56 370H-56Z" fill="#e8302a" />
        <GuestHead g={g} look={6} />
        <path d="M-78 318L-104 240L-104 176" stroke={g.skin} strokeWidth="24" {...round} /><path d="M-78 318L-96 260" stroke={g.shirt} strokeWidth="36" {...round} />
        <svg x="-143" y="76" width="78" height="78" overflow="visible"><g className="vpop__tool"><ToolArt id={tool} /></g></svg>
        <path d="M-118 152v20M-105 148v24M-92 152v20" stroke={g.skin} strokeWidth="11" {...round} />
      </g>
      {/* the guest, in a chair and under a cape */}
      <g transform="translate(152 92) scale(.86)">
        <path d="M-70 330V178Q-70 150-42 150H42Q70 150 70 178V330Z" fill="#8f1212" /><path d="M-34 150V126Q-34 112-20 112H20Q34 112 34 126V150Z" fill="#b30f0f" />
        <GuestBack g={guest} /><path d="M-19 214H19V270H-19Z" fill={guest.shade} />
        <path d="M-94 340C-98 292-62 268-24 256Q0 270 24 256C62 268 98 292 94 340Z" fill="#fff1e6" /><path d="M-26 256Q0 274 26 256" stroke="#e8302a" strokeWidth="9" {...round} /><path d="M-44 292L-52 336M40 290L50 336" stroke="#d9c4b2" strokeWidth="5" {...round} />
        <GuestHead g={guest} look={-5} />
      </g>
    </svg>
  );
}

export function TeamPop() {
  const stations = TEAM.map((of, i) => <span key={i} className="vpop__one" style={{ '--i': i } as CSSProperties}><Station of={of} /></span>);
  return (
    <LiveScene className="fscene vpop">
      {stations.slice(0, 2)}<Salon />{stations.slice(2)}
      <Ground />
    </LiveScene>
  );
}
