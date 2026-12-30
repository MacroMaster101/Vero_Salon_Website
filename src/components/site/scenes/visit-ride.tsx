import type { CSSProperties, ReactNode } from 'react';
import { Bike, Car, Tuk, Van } from '@/components/booking/street-vehicles';
import { ARRIVE, PARKED } from './cast';
import { Group, partyWide } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground, Salon, Tree } from './set-pieces';

/**
 * Visit: a three-wheeler, a car and a scooter come along the road, which bends with the
 * footer, and stop at the salon. Families and friends get out and go in, and another
 * family comes out and walks to the parking. Decoration only.
 * Styles and timing: footer-scenes.css (.vride).
 */
const RIDES: { by: ReactNode; wide: number }[] = [
  { by: <Tuk c="#e8302a" />, wide: .84 }, { by: <Car c="#4a7fa8" />, wide: 1.12 }, { by: <Bike c="#d9a13b" pillion />, wide: .72 },
];

export function VisitRide() {
  return (
    <LiveScene className="fscene vride">
      <Tree />
      <Tree />
      <Salon />
      <div className="vride__park">
        <svg viewBox="0 0 40 120" className="vride__sign"><path d="M20 30V120" stroke="#8b8580" strokeWidth="5" /><rect x="2" y="2" width="36" height="40" rx="8" fill="#2563b0" /><path d="M14 34V11H22Q30 11 30 18T22 25H14" stroke="#fff" strokeWidth="5" {...{ fill: 'none', strokeLinejoin: 'round' }} /></svg>
        <span className="is-bike"><Bike c="#3f7f74" rider={false} /></span><span className="is-van"><Van c="#7aa694" empty /></span>
      </div>
      <Ground />
      <span className="vride__out" style={{ '--p': partyWide(PARKED) } as CSSProperties}><Group people={PARKED} /></span>
      {ARRIVE.map((people, i) => <span key={i} className="vride__who" style={{ '--i': i, '--p': partyWide(people) } as CSSProperties}><Group people={people} /></span>)}
      {RIDES.map((r, i) => <span key={i} className="vride__by" style={{ '--i': i, '--wide': r.wide } as CSSProperties}><span>{r.by}</span></span>)}
    </LiveScene>
  );
}
