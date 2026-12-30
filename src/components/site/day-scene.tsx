import { Shop } from '@/components/booking/salon-street';
import { Bike, Car, Tuk, Van } from '@/components/booking/street-vehicles';

const PALM = 'M58 198c4-22 4-40 0-58l5-1c5 20 5 38 3 59zM60 140c-14-10-28-8-36 4 12-6 24-5 36-4zm0 0c-8-16-20-20-32-14 14 0 22 6 32 14zm1 0c2-16 14-24 28-18-13 2-20 8-28 18zm0 0c14-6 28-2 32 12-10-10-20-12-32-12z';

// who is parked at which of the day's moments (0 is the first); the outer two show only where the picture is wide
const PARKED = [
  { x: -80, w: 100, h: 54, here: [3, 4], car: <Car c="#d9a13b" empty /> },
  { x: 26, w: 100, h: 54, here: [1, 2, 3], car: <Car c="#4a7fa8" empty /> },
  { x: 134, w: 48, h: 47, here: [0, 1, 2, 3, 4, 5], car: <Bike c="#cc0000" rider={false} /> },
  { x: 192, w: 72, h: 54, here: [0, 2, 3, 4], car: <Tuk c="#cc0000" empty /> },
  { x: 272, w: 104, h: 58, here: [2, 3, 5], car: <Van c="#7aa694" empty /> },
  { x: 386, w: 100, h: 54, here: [1, 2, 3, 4], car: <Car c="#dfe6ea" empty /> },
];

/**
 * The salon from outside, for the time-lapse on Our story: the same drawn shop as on
 * the booking street, with its parking filling and emptying through the day under a
 * sun that sets and a moon that rises. Sky and light follow --sun, --moon and --night
 * from DayStory. Decorative. Styles: story-page.css (.vlapse__sky).
 */
export function DayScene({ now }: { now: number }) {
  return (
    <div className="vlapse__sky" aria-hidden="true">
      <svg viewBox="0 0 400 420">
        <defs><radialGradient id="vlapse-glow"><stop stopColor="#ffcf7a" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <g className="is-stars">{[[40, 150], [92, 100], [130, 160], [178, 90], [236, 150], [282, 96], [322, 150], [366, 110], [70, 40], [150, 10], [250, 50], [330, 20], [96, -50], [214, -40], [300, -90], [160, -100], [-60, 130], [-110, 180], [460, 120], [510, 170]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.5 : 2.3} />)}</g>
        <g className="is-clouds">{['translate(236 34)', 'translate(34 34) scale(.72)', 'translate(250 -84) scale(.65)', 'translate(-116 116) scale(.7)', 'translate(420 128) scale(.8)'].map((at) => <path key={at} transform={at} d="M18 40a16 16 0 0 1 2-32 26 26 0 0 1 49-4 19 19 0 0 1 27 17 10 10 0 0 1-2 19z" />)}</g>
        <circle className="is-path" cx="200" cy="300" r="170" />
        <g className="is-sun"><circle cx="200" cy="130" r="28" /><circle cx="200" cy="130" r="17" /></g>
        <g className="is-moon"><circle cx="200" cy="130" r="17" /><circle cx="194" cy="125" r="3.4" /><circle cx="205" cy="135" r="4.4" /><circle cx="207" cy="123" r="2" /></g>
        <g className="is-land">
          <path d="M-300 292q120-26 260-10t240-6 220 4 280-6v80h-1000z" opacity=".55" />
          <path transform="translate(-74 -20) scale(1.8)" d={PALM} /><path transform="translate(276 24) scale(1.58)" d={PALM} />
          <path d="M-84 340v-50c-22 0-34-18-28-36-8-16 4-36 28-36s36 20 28 36c6 18-6 36-22 36v50zM478 340v-44c-20 0-30-16-25-32-7-14 4-32 25-32s32 18 25 32c5 16-5 32-19 32v44z" />
        </g>
        <svg x="56" y="187" width="281" height="149.3"><Shop /></svg>
        <g className="is-lot">
          <rect x="-300" y="335" width="1000" height="12" fill="#d9cfc3" /><rect x="-300" y="346" width="1000" height="80" fill="#77726f" />
          <path d="M-88 350l-8 42M20 350l-8 42M130 350l-6 42M187 350l-4 42M268 350v42M380 350l6 42M490 350l8 42" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M356 336v-46" stroke="#6b6663" strokeWidth="4" /><rect x="344" y="268" width="24" height="26" rx="6" fill="#2458a8" /><text x="356" y="287" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700">P</text>
        </g>
        <ellipse className="is-glow" cx="196" cy="354" rx="170" ry="24" fill="url(#vlapse-glow)" />
        {PARKED.map((v) => (
          <g key={v.x} className={`is-parked${v.here.includes(now) ? '' : now < v.here[0]! ? ' is-coming' : ' is-gone'}`}>
            <g><svg x={v.x} y={390 - v.h} width={v.w} height={v.h}>{v.car}</svg></g>
          </g>
        ))}
      </svg>
    </div>
  );
}
