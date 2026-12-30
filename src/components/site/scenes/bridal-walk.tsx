import type { CSSProperties } from 'react';
import { Car } from '@/components/booking/street-vehicles';
import { BEFORE, BRIDE, DRUMMERS, FAMILIES, FLOWER_KIDS, GROOM } from './cast';
import { Figure, Group, partyWide, round, Standing, type FullGuest, type Party } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground, Salon } from './set-pieces';

/**
 * Bride and groom: two people come to the salon in their everyday clothes and leave it
 * dressed for their wedding. The flower car takes them to the poruwa, where the drummers,
 * the children and both families are waiting. Decoration only.
 * Styles and timing: footer-scenes.css (.vwed).
 */
const HEART = 'M0 26C-34 4-30-24-13-24C-5-24 0-18 0-13C0-18 5-24 13-24C30-24 34 4 0 26Z';
const BLOOM = ['#ff5a4f', '#fff1e6', '#ffd166', '#ef8f86'];
const Blooms = ({ at }: { at: [number, number][] }) => at.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} fill={BLOOM[i % 4]}><circle cy="-3" r="3" /><circle cx="3" r="3" /><circle cy="3" r="3" /><circle cx="-3" r="3" /><circle r="1.8" fill="#ffd166" /></g>);

const Drummer = ({ w }: { w: FullGuest }) => (
  <Figure w={w} near="drum" far="drum">
    <path d="M-46 128C-46 84 46 84 46 128Q0 108-46 128Z" fill="#fff1e6" /><path d="M-46 126Q0 104 46 126" stroke="#e8302a" strokeWidth="9" {...round} /><circle cx="0" cy="98" r="8" fill="#e6b85c" />
    <path d="M-34 272L34 384M34 272L-34 384" stroke="#c8181d" strokeWidth="8" {...round} /><path d="M-46 404Q0 418 46 404" stroke="#c8181d" strokeWidth="16" {...round} />
    <path d="M-46 354Q0 332 46 354V400Q0 422-46 400Z" fill="#8a4a24" /><path d="M-38 352L-24 404L-10 346L4 410L18 346L30 406L40 352" stroke="#f0c987" strokeWidth="4" {...round} /><ellipse cx="-47" cy="377" rx="9" ry="25" fill="#fff1e6" /><ellipse cx="47" cy="377" rx="9" ry="25" fill="#fff1e6" />
  </Figure>
);

const COUPLE: Party = [{ w: GROOM, at: 0, far: 'hold' }, { w: BRIDE, at: 104 }];
const Dressed = () => (
  <Group people={COUPLE} draw={(p) => <Standing {...p}>{p.w === GROOM
    ? <><path d="M0 284L-9 300L0 330L9 300Z" fill="#d9a13b" /><circle cx="-30" cy="306" r="8" fill="#fff1e6" /></>
    : <><path d="M0 104V122" stroke="#e6b85c" strokeWidth="5" {...round} /><circle cy="126" r="6" fill="#e8302a" /><path d="M-20 246Q0 262 20 246" stroke="#e6b85c" strokeWidth="6" {...round} />
      <g fill="#fff1e6"><circle cx="-26" cy="66" r="9" /><circle cx="-10" cy="58" r="9" /><circle cx="8" cy="57" r="9" /><circle cx="25" cy="65" r="9" /></g></>}</Standing>} />
);

/** Where they are going: a poruwa, the dressed platform of a Sri Lankan wedding. */
const Poruwa = () => (
  <svg viewBox="0 0 360 290" className="vwed__poruwa">
    <path d="M46 70H314V262H46Z" fill="#8f2733" /><path d="M46 70Q90 150 60 262H46ZM314 70Q270 150 300 262H314Z" fill="#fff1e6" /><path d="M112 262V150Q112 96 180 96T248 150V262Z" fill="#a63a45" />
    <path d="M52 262V72M308 262V72" stroke="#e6b85c" strokeWidth="14" /><path d="M20 72Q60 60 74 26Q130 40 180 6Q230 40 286 26Q300 60 340 72Z" fill="#fff1e6" /><path d="M20 72Q60 60 74 26Q130 40 180 6Q230 40 286 26Q300 60 340 72" stroke="#e6b85c" strokeWidth="6" {...round} />
    <path d="M20 72Q50 100 80 72Q110 100 140 72Q160 92 180 72Q200 92 220 72Q250 100 280 72Q310 100 340 72" stroke="#5fa56b" strokeWidth="6" {...round} />
    {[[20, 74], [50, 86], [80, 74], [110, 86], [140, 74], [180, 74], [220, 74], [250, 86], [280, 74], [310, 86], [340, 74], [52, 120], [52, 160], [52, 200], [308, 120], [308, 160], [308, 200], [180, 12]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} fill={BLOOM[i % 4]}><circle cy="-6" r="6" /><circle cx="6" r="6" /><circle cy="6" r="6" /><circle cx="-6" r="6" /><circle r="4" fill="#ffd166" /></g>)}
    <path d="M22 256H338V274H22Z" fill="#e6b85c" /><path d="M8 272H352V290H8Z" fill="#c8181d" />
  </svg>
);
const DRIVER: [number, number, string, string][] = [[76, 32, '#3f281c', '#5d7186']];
const [girl, boy] = FLOWER_KIDS;

export function BridalWalk() {
  return (
    <LiveScene className="fscene vwed">
      <Ground />
      <div className="vwed__world">
      <Salon />
      <svg viewBox="0 0 320 120" className="vwed__magic">{[[40, 70, 1], [96, 30, .7], [150, 64, 1.1], [206, 24, .8], [262, 66, 1], [300, 34, .6]].map(([x, y, size], i) => <g key={x} transform={`translate(${x} ${y}) scale(${size})`}><path style={{ animationDelay: `${i * -.3}s` }} d="M0-22L6-6L22 0L6 6L0 22L-6 6L-22 0L-6-6Z" fill="#f5b82e" /></g>)}</svg>
      <span className="vwed__car"><span><Car c="#efe0c6" riders={DRIVER} /><span className="vwed__in"><Car c="#efe0c6" riders={[[39, 32, '#2f211b', '#8f2733'], [53, 32, '#4b2a1d', '#fff1e6'], ...DRIVER]} /></span><svg viewBox="0 0 120 64"><path d="M112 34L86 28L70 14" stroke="#e8302a" strokeWidth="2.500" {...round} /><Blooms at={[[111, 33], [98, 30], [85, 27], [72, 13], [48, 13]]} /></svg></span></span>
      <Poruwa />
      {DRUMMERS.map((w, i) => <span key={i} className="vwed__guest is-drummer" style={{ '--side': i ? 1 : -1 } as CSSProperties}><Drummer w={w} /></span>)}
      {FAMILIES.map((people, i) => <span key={i} className="vwed__guest is-family" style={{ '--side': i ? 1 : -1, '--p': partyWide(people) } as CSSProperties}><Group people={people} /></span>)}
      <span className="fs-walker vwed__before" style={{ '--p': partyWide(BEFORE) } as CSSProperties}><Group people={BEFORE} /></span>
      <span className="fs-walker vwed__after" style={{ '--p': partyWide(COUPLE) } as CSSProperties}><span className="vwed__going"><Dressed /></span><span className="vwed__still"><Dressed /></span></span>
      {[girl!, boy!].map(({ w }, i) => <span key={i} className="vwed__guest is-kid" style={{ '--side': i ? 1 : -1 } as CSSProperties}><Group people={[{ w, at: 0, near: 'wave', far: 'wave' }]} /></span>)}
      {[0, 1, 2].map((i) => <svg key={i} viewBox="-34 -28 68 58" className="vwed__heart" style={{ '--i': i } as CSSProperties}><path d={HEART} fill="#e8302a" /></svg>)}
      </div>
      {Array.from({ length: 12 }, (_, i) => <i key={i} className="vwed__petal" style={{ '--i': i, '--x': `${(i * 37 + 9) % 100}%`, '--c': BLOOM[i % 4] } as CSSProperties} />)}
    </LiveScene>
  );
}
