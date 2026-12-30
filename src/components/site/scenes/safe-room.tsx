import type { CSSProperties, ReactNode } from 'react';
import { KEEPERS, SHREDS } from './cast';
import { At, Group, partyWide, round, Standing, type Party } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground, Salon, Tree } from './set-pieces';

/**
 * Privacy: guests bring a card with their details to the salon's lockers. A door opens,
 * the card flies in and the padlock snaps shut. Beside them a stylist feeds old cards to
 * the shredder. Decoration only. Styles and timing: footer-scenes.css (.vsafe).
 */
const Card = () => <g><rect x="-34" y="-44" width="68" height="48" rx="7" fill="#fff" stroke="#2a1512" strokeWidth="4" /><circle cx="-16" cy="-24" r="8" fill="#e8302a" /><path d="M0-30H22M0-18H16M-22-6H22" stroke="#b9aea2" strokeWidth="5" {...round} /></g>;

/** One door; the open one swings on its left side. */
function Door({ x, y, tag, open }: { x: number; y: number; tag: string; open?: boolean }) {
  const face: ReactNode = <>
    <rect width="132" height="206" rx="8" fill="var(--door)" />
    <path d="M36 28H96M36 44H96M36 60H96" stroke="#000" strokeOpacity=".28" strokeWidth="7" {...round} />
    <rect x="38" y="84" width="56" height="26" rx="5" fill="#fff1e6" /><path d="M48 97H84" stroke={tag} strokeWidth="7" {...round} />
    <circle cx="112" cy="130" r="9" fill="#f0c987" />
  </>;
  return (
    <g transform={`translate(${x} ${y})`}>
      {open && <><rect width="132" height="206" rx="8" fill="#2a1512" /><path d="M12 150H120" stroke="#6d4427" strokeWidth="9" /><path d="M24 145V104H42V145ZM50 145V96H66V145ZM74 145V110H92V145Z" fill="#e39a2d" /></>}
      {open ? <g className="vsafe__door">{face}</g> : face}
    </g>
  );
}
const TAGS = ['#e39a2d', '#2f7f79', '#c81e2b', '#5d7186', '#c84f7a', '#6c8f5a', '#e8443a', '#4f6f9c'];

const Lockers = () => (
  <svg viewBox="0 0 620 700">
    <path d="M60 640V694M560 640V694" stroke="#2a2624" strokeWidth="22" />
    <rect x="8" y="178" width="604" height="474" rx="20" fill="var(--case)" />
    {TAGS.map((tag, i) => <Door key={tag} x={26 + (i % 4) * 145.4} y={198 + Math.floor(i / 4) * 220} tag={tag} open={i === 1} />)}
    {/* the padlock on top: its bar drops when a card is in */}
    <path className="vsafe__bar" d="M272 104V70Q272 32 310 32T348 70V104" stroke="#8b8580" strokeWidth="17" {...round} />
    <g className="vsafe__lock"><rect x="246" y="92" width="128" height="94" rx="18" fill="#e8302a" /><path className="vsafe__tick" d="M282 138L302 158L340 118" stroke="#fff" strokeWidth="15" {...round} pathLength="1" /></g>
    <g className="vsafe__sparks" stroke="#f5b82e" strokeWidth="11" {...round}><path d="M206 96L176 82M212 136H178M414 96L444 82M408 136H442" /></g>
  </svg>
);

/** Whoever carries the card holds it up in front. */
const carry = (p: Party[number], i: number, all: Party) => i === all.length - 1
  ? <Standing {...p} far="wave"><g transform="translate(92 196)"><g className="vsafe__card"><Card /></g></g></Standing>
  : <Standing {...p} />;

const Shredder = () => (
  <svg viewBox="0 0 380 552">
    <path d="M36 400H176V524Q176 545 156 545H56Q36 545 36 524Z" fill="var(--bin)" />
    <g className="vsafe__strips" stroke="#fff1e6" strokeWidth="9" {...round}>{[60, 84, 106, 128, 152].map((x, i) => <path key={x} style={{ animationDelay: `${i * -.31}s` }} d={`M${x} 392v34`} />)}</g>
    <path d="M36 440H176V524Q176 545 156 545H56Q36 545 36 524Z" fill="#7a4f2f" /><path d="M66 460V526M106 460V526M146 460V526" stroke="#000" strokeOpacity=".2" strokeWidth="8" {...round} />
    <g className="vsafe__feed"><g transform="translate(106 306)"><Card /></g></g>
    <path d="M20 312H192Q204 312 204 324V382Q204 394 192 394H20Q8 394 8 382V324Q8 312 20 312Z" fill="#c8181d" /><path d="M56 326H156" stroke="#2a1512" strokeWidth="11" {...round} /><circle className="vsafe__lamp" cx="176" cy="366" r="9" fill="#7ee08d" />
    <At x={262}><Standing w={SHREDS} near="work" /></At>
  </svg>
);

export function SafeRoom() {
  return (
    <LiveScene className="fscene vsafe">
      <Tree />
      <Tree />
      <Salon />
      <span className="vsafe__case"><Lockers /></span>
      <span className="vsafe__shred"><Shredder /></span>
      <Ground />
      {KEEPERS.map((people, i) => (
        <span key={i} className="fs-walker vsafe__one" style={{ '--i': i, '--p': partyWide(people) } as CSSProperties}>
          {['is-with', 'is-still'].map((c) => <span key={c} className={`fs-look ${c}`}><Group people={people} draw={(p) => carry(p, people.indexOf(p), people)} /></span>)}
          <span className="fs-look is-free"><Group people={people} /></span>
        </span>
      ))}
    </LiveScene>
  );
}
