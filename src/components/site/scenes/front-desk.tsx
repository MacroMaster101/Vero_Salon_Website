import type { CSSProperties } from 'react';
import { AGREE, DESK, PAYS } from './cast';
import { At, Group, partyWide, round, Standing } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground, Salon, Tree } from './set-pieces';

/**
 * Terms: guests stop at the front desk and shake hands on it, and each time the board
 * beside it gets a tick: a time booked, nothing paid before, come as you are. At the till
 * someone pays after a visit. Decoration only. Styles and timing: footer-scenes.css (.vdeal).
 */
const Desk = () => (
  <svg viewBox="0 0 400 552">
    <g className="vdeal__idle"><At x={130}><Standing w={DESK} /></At></g>
    <g className="vdeal__shake"><At x={130}><Standing w={DESK} near="reach" /></At></g>
    <path d="M52 412H380V545H52Z" fill="#c8181d" /><path d="M84 436H200V524H84ZM232 436H348V524H232Z" fill="#a30f14" /><path d="M36 392H396V418H36Z" fill="#8a5a34" />
    {/* the open book, a bell and flowers */}
    <path d="M196 390Q224 368 252 388Q280 368 308 390V350Q280 332 252 350Q224 332 196 350Z" fill="#fff" stroke="#2a1512" strokeWidth="4" strokeLinejoin="round" /><path d="M252 350V388M210 360Q226 352 240 360M264 360Q280 352 294 360" stroke="#b9aea2" strokeWidth="5" {...round} />
    <path d="M334 392Q334 364 356 364T378 392Z" fill="#f0c987" /><path d="M356 364V354" stroke="#b98a45" strokeWidth="8" {...round} />
  </svg>
);

const Board = () => (
  <svg viewBox="0 0 300 552">
    <path d="M70 60L26 545M230 60L274 545M150 380V500" stroke="#8a5a34" strokeWidth="16" {...round} />
    <rect x="34" y="70" width="232" height="330" rx="16" fill="#fff" stroke="#2a2624" strokeWidth="10" /><path d="M108 52H192V88H108Z" fill="#e8302a" />
    <g transform="translate(64 116)" stroke="#2a1512" strokeWidth="6" {...round}><path d="M2 8H50V52H2ZM2 22H50M14 0V12M38 0V12" /></g>
    <g transform="translate(64 208)" stroke="#2a1512" strokeWidth="6" {...round}><path d="M0 10H52V44H0Z" /><circle cx="26" cy="27" r="9" /></g>
    <g transform="translate(64 300)" stroke="#2a1512" strokeWidth="6" {...round}><path d="M8 54V0H44V54M0 54H52" /><circle cx="34" cy="30" r="2" /></g>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(150 ${118 + i * 92})`}><rect x="22" width="54" height="54" rx="13" fill="none" stroke="#b9aea2" strokeWidth="6" /><path className={`vdeal__tick is-${i + 1}`} d="M34 27L46 40L78 2" stroke="#1f9d55" strokeWidth="13" {...round} pathLength="1" /></g>)}
  </svg>
);

const Till = () => (
  <svg viewBox="0 0 480 552">
    <At x={390}><Standing w={PAYS.takes} near="reach" /></At>
    <path d="M196 412H470V545H196Z" fill="#8a5a34" /><path d="M222 436H444V524H222Z" fill="#74482a" /><path d="M182 392H480V418H182Z" fill="#c8181d" />
    <path d="M214 392L224 340H318L328 392Z" fill="#5d7186" /><path d="M232 300H310V340H232Z" fill="#3b4a5a" /><path d="M244 312H298V328H244Z" fill="#bfe8c8" /><path d="M236 358H306M232 374H310" stroke="#fff" strokeOpacity=".6" strokeWidth="6" {...round} />
    <At x={90}><Standing w={PAYS.gives} far="reach" /></At>
    {[0, 1].map((i) => <g key={i} className="vdeal__coin" style={{ animationDelay: `${i * -1.3}s` }}><circle cx="176" cy="278" r="15" fill="#f5b82e" stroke="#b9822a" strokeWidth="5" /></g>)}
  </svg>
);

const Yes = () => <svg viewBox="0 0 120 110"><path d="M22 6H98Q114 6 114 22V62Q114 78 98 78H72L58 102L50 78H22Q6 78 6 62V22Q6 6 22 6Z" fill="#fff" stroke="#2a1512" strokeWidth="5" strokeLinejoin="round" /><path d="M36 42L53 59L85 25" stroke="#1f9d55" strokeWidth="13" {...round} /></svg>;

export function FrontDesk() {
  return (
    <LiveScene className="fscene vdeal">
      <Tree />
      <Tree />
      <Salon />
      <span className="vdeal__board"><Board /></span>
      <span className="vdeal__desk"><Desk /></span>
      <span className="vdeal__till"><Till /></span>
      <Ground />
      {AGREE.map((people, i) => (
        <span key={i} className="fs-walker vdeal__one" style={{ '--i': i, '--p': partyWide(people) } as CSSProperties}>
          {['is-with', 'is-free'].map((c) => <span key={c} className={`fs-look ${c}`}><Group people={people} /></span>)}
          <span className="fs-look is-still"><Group people={people.map((p, k) => (k === people.length - 1 ? { ...p, far: 'reach' } : p))} /></span>
        </span>
      ))}
      <span className="vdeal__yes"><Yes /></span>
    </LiveScene>
  );
}
