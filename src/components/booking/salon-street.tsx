'use client';
import { useEffect, useRef } from 'react';
import { Bike, Bus, Car, Tuk, Van } from './street-vehicles';

/* A little street with the salon, for the room a booking step leaves empty. Customers
   walk in with messy hair and come out again with a fresh cut, waving; the stylist
   waves from the door, which opens for each of them. All drawn here, so it stays sharp
   and follows the theme. It measures the room that is left and stays away when there is
   too little. A road runs past with a small parking lot by the shop, where a
   three-wheeler pulls in and leaves again. Decorative, so hidden from screen readers. Movement: salon-street.css. */

const SKIN = '#b87a56';
const line = (w: number) => ({ fill: 'none', strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;

function Leg({ color, shoe, far }: { color: string; shoe: string; far?: boolean }) {
  return (
    <g transform="translate(32 73)"><g className={`vst-thigh${far ? ' is-far' : ''}`} opacity={far ? 0.78 : undefined}>
      <path d="M0 0V20" stroke={color} {...line(9)} />
      <g transform="translate(0 20)"><g className={`vst-shin${far ? ' is-far' : ''}`}>
        <path d="M0 0V18" stroke={color} {...line(7.5)} />
        <path d="M-1 22.5h7" stroke={shoe} {...line(6)} />
      </g></g>
    </g></g>
  );
}
/** An arm that swings with the step, or one held up and waving. */
function Arm({ sleeve, far, wave }: { sleeve: string; far?: boolean; wave?: boolean }) {
  return (
    <g transform="translate(32 45)"><g className={wave ? 'vst-up' : `vst-arm${far ? ' is-far' : ''}`} opacity={far ? 0.78 : undefined}>
      <path d="M0 0V14" stroke={sleeve} {...line(7)} />
      <g transform="translate(0 14)"><g className={wave ? 'vst-wave' : 'vst-fore'}>
        <path d="M0 0V12" stroke={SKIN} {...line(5.5)} /><circle cy="14" r="3.6" fill={SKIN} />
      </g></g>
    </g></g>
  );
}
const Face = () => <>
  <path d="M31 34v8" stroke={SKIN} {...line(7)} />
  <circle cx="33" cy="25" r="11" fill={SKIN} /><circle cx="44" cy="26.5" r="2.1" fill={SKIN} />
  <circle cx="39.5" cy="23.5" r="1.4" fill="#22130c" /><path d="M37.5 30q3 2.4 5 .2" stroke="#6b2f22" {...line(1.4)} />
</>;

type Look = { top: string; legs: string; shoe: string; hair: string; body: string; before: string; after: string; skirt?: boolean };
const LOOKS: Record<'ruwan' | 'dilini' | 'boy' | 'kasun', Look> = {
  ruwan: {
    top: '#f3eadb', legs: '#4d6c97', shoe: '#c9c4bd', hair: '#59351f', body: 'M23 44q9-6 18 0l1 31H22z',
    before: 'M22 30q-6-4-3-9-3-5 3-7 1-6 7-4 4-4 8 0 6-1 6 5 4 2 0 6l-4-2-7 1-3 5zM30 33q6 5 13 1l-1 6q-6 5-11-1z',
    after: 'M23 23q-2-9 7-11 3-3 9-1 7 1 5 6-7 2-14 2l-3 7z',
  },
  kasun: {
    top: '#3f7f74', legs: '#8d8478', shoe: '#e9e4dc', hair: '#3f281c', body: 'M23 44q9-6 18 0l1 31H22z',
    before: 'M23 31q-5-5-2-10-3-6 4-7 2-5 8-3 5-3 8 1 6 0 5 7l-5 2-5-1-5 2-2 8zM30 32q6 4 13 0 0 9-6 9-6 0-7-9z',
    after: 'M23 24q-1-7 3-9 2-6 10-6 9 0 7 7-6 3-12 2l-4 2-1 5zM31 32l3 .5q3 3.5 9-.5-1 6-6 6-5 0-6-6z',
  },
  dilini: {
    top: '#d9a13b', legs: SKIN, shoe: '#9c1f1f', hair: '#4b2a1d', body: 'M25 44q7-5 14 0l2 17 8 24q-16 6-33 0l8-24z', skirt: true,
    before: 'M43 17q1-5-4-6-3-5-9-3-6-2-8 4-6 1-4 7-5 3-2 8-4 4 0 7-1 5 4 6l4-3 3 2 2-9-1-6 6-7z',
    after: 'M44 19q-1-10-12-10-11 1-11 13 0 12-5 20 7 3 12-2 2-6 1-13 1-6 7-7z',
  },
  boy: {
    top: '#c8453c', legs: '#58627a', shoe: '#efe9df', hair: '#4b2a1d', body: 'M23 44q9-6 18 0l1 31H22z',
    before: 'M21 29q-5-6-1-11 0-7 7-7 5-5 10-1 8 0 8 8l1 5-4-1-3 2-3-2-4 2-4-1-2 6z',
    after: 'M23 24q-2-11 8-13 11-2 13 6-6 1-9-1-4 4-9 4l-1 5z',
  },
};

function Person({ who, wave }: { who: keyof typeof LOOKS; wave: 'coming' | 'going' }) {
  const p = LOOKS[who];
  return (
    <svg viewBox="0 0 64 120" className={`vst-person is-${who}`}>
      <g className="vst-bob">
        <Arm sleeve={p.top} far />
        <Leg color={p.legs} shoe={p.shoe} far /><Leg color={p.legs} shoe={p.shoe} />
        <Face />
        <path d={p.body} fill={p.top} stroke={p.top} strokeWidth="3" strokeLinejoin="round" />
        <path className="vst-before" d={p.before} fill={p.hair} stroke={p.hair} strokeWidth="1.5" strokeLinejoin="round" />
        <path className="vst-after" d={p.after} fill={p.hair} stroke={p.hair} strokeWidth="1.5" strokeLinejoin="round" />
        <g className={wave === 'coming' ? 'vst-after' : 'vst-before'}><Arm sleeve={p.top} /></g>
        <g className={wave === 'coming' ? 'vst-before' : 'vst-after'}><Arm sleeve={p.top} wave /></g>
      </g>
    </svg>
  );
}

/** `id` keeps its clip shapes apart when a page draws the shop twice. */
export const Shop = ({ id = 'vst' }: { id?: string }) => (
  <svg viewBox="0 0 320 170" className="vst-shop">
    <defs>
      <clipPath id={`${id}-pole`}><rect x="296" y="78" width="13" height="42" rx="2" /></clipPath>
      <clipPath id={`${id}-glass`}><rect x="146" y="68" width="136" height="70" rx="5" /></clipPath>
    </defs>
    <rect x="14" y="10" width="300" height="158" rx="9" fill="var(--wall)" />
    <rect x="14" y="150" width="300" height="18" fill="var(--base)" />
    {/* the sign */}
    <rect x="28" y="17" width="272" height="25" rx="7" fill="var(--sign)" />
    <text x="164" y="35.5" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="600" letterSpacing="-.3">Vero Salon</text>
    {/* the door: a warm room behind, and the leaf that swings open */}
    <rect x="38" y="66" width="52" height="102" rx="4" fill="var(--frame)" />
    <rect x="42" y="70" width="44" height="98" fill="var(--warm)" />
    <g className="vst-door">
      <rect x="42" y="70" width="44" height="98" fill="#b30f0f" />
      <rect x="48" y="76" width="32" height="58" rx="3" fill="var(--glass)" />
      <rect x="52" y="92" width="24" height="12" rx="3" fill="#fff" /><text x="64" y="101" textAnchor="middle" fill="#b30f0f" fontSize="8" fontWeight="700">Open</text>
      <path d="M79 142v10" stroke="#f4d9a4" {...line(2.6)} />
    </g>
    {/* the window: mirrors, a chair and lamps */}
    <rect x="142" y="64" width="144" height="78" rx="7" fill="var(--frame)" />
    <rect x="146" y="68" width="136" height="70" rx="5" fill="var(--warm)" />
    <g clipPath={`url(#${id}-glass)`}>
      <path d="M176 60v16M214 60v12M252 60v16" stroke="var(--frame)" strokeWidth="1.4" />
      <path d="M169 82q7-11 14 0zM207 78q7-11 14 0zM245 82q7-11 14 0z" fill="#b30f0f" />
      <rect x="196" y="86" width="36" height="34" rx="17" fill="#fff" opacity=".75" /><path d="M204 108l16-16" stroke="#fff" {...line(3)} />
      <path d="M160 100q0-5 5-5h3q4 0 4 5v14h14q5 0 5 5v4h-31z" fill="#8f1212" /><path d="M176 123v12M166 137h20M159 109h-3v8" stroke="var(--frame)" {...line(3)} />
      <path d="M246 118h32M250 118v-8M257 118v-12M264 118v-7M271 118v-10" stroke="#8f1212" {...line(4)} />
      <path className="vst-shine" d="M150 150l34-90h12l-34 90z" fill="#fff" opacity=".28" />
    </g>
    {/* the awning */}
    <path d="M24 46h280l8 15H16z" fill="#fff" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${24 + i * 35} 46h17.5l${(i * 2 + 1) * 0.5 - 4} 15h-18.5z`} fill="#cc0000" />)}
    {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${16 + i * 18.5} 60.5h18.5v3a9.25 6 0 0 1-18.5 0z`} fill={i % 2 ? '#fff' : '#cc0000'} />)}
    {/* the barber pole */}
    <rect x="296" y="78" width="13" height="42" rx="2" fill="#fff" />
    <g clipPath={`url(#${id}-pole)`}><g className="vst-stripes">{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M292 ${72 + i * 12}l22-10v5l-22 10z`} fill={i % 2 ? '#24478f' : '#cc0000'} />)}</g></g>
    <path d="M294 76h17M294 122h17" stroke="#b9b4ae" {...line(5)} />
    {/* plants */}
    <path d="M150 150q-7-12-3-19 7 5 6 17 5-14 11-13 0 10-9 17z" fill="#3f8a5a" /><path d="M145 152h19l-3 16h-13z" fill="#c9c2b8" />
    {/* the stylist at the door, waving */}
    <g className="vst-host">
      <path d="M112 134v28M121 134v28" stroke="#4a4a52" {...line(7)} /><path d="M108 166h5M121 166h5" stroke="#efe9df" {...line(5)} />
      <path d="M104 110l-3 14 5 9" stroke="#37373f" {...line(6)} />
      <path d="M106 108q10-6 21 0l1 30h-23z" fill="#37373f" stroke="#37373f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M110 113h13l3 31h-19z" fill="#cc0000" /><path d="M111 114l1-8M122 114l-1-8" stroke="#cc0000" {...line(2)} />
      <path d="M116.5 98v8" stroke={SKIN} {...line(6)} /><circle cx="116.5" cy="92" r="9.5" fill={SKIN} />
      <path d="M107 92q-3-11 7-13 11-2 13 6 0 4-2 7-1-6-5-7-6 2-10 1-2 2-3 6z" fill="#3f281c" />
      <circle cx="113" cy="92.5" r="1.2" fill="#22130c" /><circle cx="120" cy="92.5" r="1.2" fill="#22130c" /><path d="M112.5 96.5q4 3.6 8 0" stroke="#6b2f22" {...line(1.4)} />
      <g transform="translate(127 111)"><g className="vst-host-arm"><path d="M0 0l8-9" stroke="#37373f" {...line(6)} />
        <g transform="translate(8 -9)"><g className="vst-host-wave"><path d="M0 0l2-12" stroke={SKIN} {...line(5)} /><circle cx="2.5" cy="-15" r="3.6" fill={SKIN} /></g></g></g></g>
    </g>
  </svg>
);

export function SalonStreet() {
  const box = useRef<HTMLDivElement>(null);
  // stands still while it is scrolled out of sight, to spare a phone's battery
  useEffect(() => {
    if (!box.current || typeof IntersectionObserver === 'undefined') return;
    const watch = new IntersectionObserver((seen) => box.current?.classList.toggle('is-away', !seen.at(-1)!.isIntersecting));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  return (
    <div className="vst" aria-hidden="true" ref={box}>
      <div className="vst__scene">
        <span className="vst__sky" />
        {/* trees and a lamp along the way */}
        <svg viewBox="0 0 300 170" className="vst__far">
          <path d="M52 168v-52M232 168v-44" stroke="var(--trunk)" {...line(6)} />
          <path d="M52 48c22 0 32 18 26 34 8 18-6 38-26 38S18 100 26 82C20 66 30 48 52 48zM232 74c17 0 25 14 20 27 6 14-5 29-20 29s-26-15-20-29c-5-13 3-27 20-27z" fill="var(--leaf)" />
          <path d="M146 168V58q0-12 12-12h6" stroke="var(--post)" {...line(4)} /><path d="M156 47h20l-4 11h-12z" fill="var(--post)" /><circle className="vst-lamp" cx="166" cy="60" r="5" fill="#ffd98a" />
        </svg>
        <Shop />
        <span className="vst__ground" /><span className="vst__road" />
        {/* the parking lot; bays without room for a whole vehicle stay empty */}
        <svg viewBox="0 0 24 70" className="vst__sign"><path d="M12 70V22" stroke="var(--post)" strokeWidth="3" /><rect x="1" y="1" width="22" height="24" rx="5" fill="#2458a8" /><text x="12" y="19" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700">P</text></svg>
        <span className="vst__bay is-1"><Car c="#4a7fa8" empty /></span>
        <span className="vst__bay is-2"><Bike c="#cc0000" rider={false} /></span>
        <span className="vst__bay is-3"><Van c="#7aa694" empty /></span>
        <div className="vst__visitor"><span><Tuk c="#cc0000" /></span></div>
        <div className="vst__walk"><Person who="ruwan" wave="going" /></div>
        <div className="vst__walk is-2"><Person who="dilini" wave="coming" /><Person who="boy" wave="going" /></div>
        <div className="vst__walk is-3"><Person who="kasun" wave="going" /></div>
        {/* traffic: the salon's side goes right, the near side left */}
        <span className="vst__drive is-bus"><Bus /></span>
        <span className="vst__drive is-bike"><Bike c="#2b2b33" /></span>
        <span className="vst__drive is-near"><Car c="#d9a13b" /></span>
        <span className="vst__drive is-near is-van"><Van c="#dfe6ea" /></span>
        <span className="vst__drive is-near is-scooter"><Bike c="#3f7f74" shirt="#d9a13b" /></span>
      </div>
    </div>
  );
}
