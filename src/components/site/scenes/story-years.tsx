import type { CSSProperties } from 'react';
import { LIVES } from './cast';
import { Group, partyWide, round } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground, Salon, Tree } from './set-pieces';

/**
 * Our story: five guests walk past the salon through the years. In a burst of sparkles
 * they are older: at the young tree, at the salon's door and at the grown tree. A child
 * with a parent, a teenager, with a family of their own, and a grandparent.
 * Decoration only. Styles and timing: footer-scenes.css (.vyears).
 */
const Sprout = () => <svg viewBox="0 0 60 80"><path d="M30 56V28M30 40Q12 40 10 22Q28 20 30 40ZM30 32Q46 32 50 14Q32 12 30 32Z" fill="#5fa56b" stroke="#3f8a5a" strokeWidth="4" strokeLinejoin="round" /><path d="M12 52H48L43 80H17Z" fill="#c8181d" /><path d="M9 48H51V58H9Z" fill="#e8302a" /></svg>;
const SPARKS: [number, number, number][] = [[-70, 150, 1], [70, 130, .8], [-86, 290, .7], [88, 270, 1], [-50, 60, .7], [40, 40, 1], [-74, 430, .8], [80, 420, .7]];

export function StoryYears() {
  return (
    <LiveScene className="fscene vyears">
      <span className="vyears__sprout"><Sprout /></span>
      <div className="vyears__young"><Tree /></div>
      <Salon />
      <div className="vyears__old"><Tree><g fill="#e8302a"><circle cx="30" cy="52" r="5" /><circle cx="60" cy="30" r="5" /><circle cx="76" cy="58" r="5" /><circle cx="48" cy="76" r="5" /></g></Tree><svg viewBox="0 0 90 50" className="vyears__bench"><path d="M8 8H82M8 20H82M4 32H86" stroke="#8a5a34" strokeWidth="7" {...round} /><path d="M14 8V48M76 8V48" stroke="#4d4542" strokeWidth="6" {...round} /></svg></div>
      <Ground />
      {LIVES.map((ages, i) => (
        <span key={i} className="fs-walker vyears__one" style={{ '--i': i } as CSSProperties}>
          {ages.map((people, k) => <span key={k} className={`vyears__age is-${k + 1}`} style={{ '--p': partyWide(people) } as CSSProperties}><Group people={people} /></span>)}
          <svg viewBox="-110 40 220 510" className="vyears__puff">{SPARKS.map(([x, y, size]) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${size})`} d="M0-30L8-8L30 0L8 8L0 30L-8 8L-30 0L-8-8Z" fill="#f5b82e" />)}</svg>
        </span>
      ))}
    </LiveScene>
  );
}
