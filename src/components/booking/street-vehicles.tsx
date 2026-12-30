/* The vehicles on the salon street. All face right; `c` is the paint. */
const line = (w: number) => ({ fill: 'none', strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;
const GLASS = 'var(--pane)', DARK = '#24222a';

const Wheel = ({ x, y = 53, r = 9 }: { x: number; y?: number; r?: number }) => <>
  <circle cx={x} cy={y} r={r} fill={DARK} /><circle cx={x} cy={y} r={r * 0.5} fill="#c9c6c2" /><circle cx={x} cy={y} r={r * 0.16} fill={DARK} />
</>;

/** Someone sitting in a vehicle: x, the height of the window's lower edge, hair and top. A fifth value makes a child. */
type Seat = [x: number, y: number, hair: string, top: string, child?: boolean];
const Seated = ({ people }: { people: Seat[] }) => people.map(([x, y, hair, top, child]) => (
  <g key={x} transform={`translate(${x} ${y})${child ? ' scale(.74)' : ''}`}><path d="M-7 0q1-6 7-6t7 6z" fill={top} /><circle cy="-10.500" r="5" fill="#b87a56" /><path d="M-5.500-11q0-6.500 5.500-6.500t5.500 5.500q-5.500 0-11 1z" fill={hair} /></g>
));

export const Car = ({ c, empty, riders = [[41, 32, '#6a3a2c', '#e39a2d', true], [53, 32, '#4b2a1d', '#f3eadb'], [76, 32, '#3f281c', '#2f7f79']] }: { c: string; empty?: boolean; riders?: Seat[] }) => (
  <svg viewBox="0 0 120 64">
    <path d="M5 53V41q0-7 8-9l15-3 14-14q4-4 10-4h23q6 0 10 4l14 14 9 2q7 2 7 9v13z" fill={c} />
    <path d="M34 29l11-11q2-2 6-2h10v13zM66 16h9q4 0 7 3l10 10H66z" fill={GLASS} />
    {!empty && <Seated people={riders} />}
    <path d="M5 45h110" stroke="#fff" strokeWidth="1.5" opacity=".35" /><path d="M69 34h7" stroke="#fff" {...line(2)} opacity=".7" />
    <path d="M110 36h5v6h-5z" fill="#ffe29a" /><path d="M5 36h4v7H5z" fill="#ff5a4d" /><Wheel x={29} /><Wheel x={91} />
  </svg>
);
export const Van = ({ c, empty }: { c: string; empty?: boolean }) => (
  <svg viewBox="0 0 126 70">
    <path d="M5 59V13q0-7 7-7h74q6 0 10 5l13 19 7 4q5 3 5 9v16z" fill={c} />
    <path d="M13 13h20v17H13zM38 13h20v17H38zM63 13h20q4 0 6 3l9 14H63z" fill={GLASS} />
    {!empty && <Seated people={[[19, 30, '#b9b2ad', '#8f2733'], [28, 30, '#5b382c', '#d9a13b', true], [48, 30, '#4b2a1d', '#c8453c'], [77, 30, '#3f281c', '#5d7186']]} />}
    <path d="M5 38h97" stroke="#cc0000" strokeWidth="4" /><path d="M60 34v22" stroke="#000" strokeWidth="1" opacity=".2" /><path d="M65 43h6" stroke="#000" {...line(2)} opacity=".35" />
    <path d="M115 40h6v7h-6z" fill="#ffe29a" /><path d="M5 43h4v8H5z" fill="#ff5a4d" /><Wheel x={29} y={59} r={9.5} /><Wheel x={97} y={59} r={9.5} />
  </svg>
);
/** A three-wheeler: the driver in front, a parent and child behind. */
export const Tuk = ({ c, empty }: { c: string; empty?: boolean }) => (
  <svg viewBox="0 0 88 66">
    <path d="M9 34L14 11q1-6 8-6h34q6 0 8 5l10 24z" fill={DARK} />
    <path d="M27 34V13h20l3 21zM55 13h2l9 19H56z" fill={GLASS} />
    {!empty && <Seated people={[[34, 34, '#4b2a1d', '#d9a13b'], [44, 34, '#6a3a2c', '#c8453c', true], [59, 33, '#3f281c', '#5d7186']]} />}
    <path d="M5 57V38q0-5 5-5h44l12-2 10 8q6 6 6 18z" fill={c} /><path d="M26 34h25v14q0 4-4 4H30q-4 0-4-4z" fill={DARK} opacity=".35" />
    <path d="M75 42h6v6h-6z" fill="#ffe29a" /><path d="M5 40h4v7H5z" fill="#ffd3c9" /><Wheel x={20} y={57} r={8} /><Wheel x={70} y={57} r={8} />
  </svg>
);
/** A motorbike or scooter; `rider` off when it is parked. */
export const Bike = ({ c, rider = true, pillion, shirt = '#f3eadb' }: { c: string; rider?: boolean; /** someone sitting behind */ pillion?: boolean; shirt?: string }) => (
  <svg viewBox="0 0 76 74">
    <path d="M15 63l12-18h20l12 18M30 62h18l5-20" stroke={DARK} {...line(4)} />
    <path d="M22 41h18l6 5 8-4 4 8q-8 0-11 9H30q-3-9-14-10 0-6 6-8z" fill={c} /><path d="M17 40h20" stroke={DARK} {...line(5)} />
    <path d="M53 43l-3-14h7" stroke={DARK} {...line(3)} /><circle cx="57" cy="37" r="3" fill="#ffe29a" />
    {!rider && <path d="M36 62l-5 11" stroke={DARK} {...line(2.5)} />}
    {pillion && <>
      <path d="M20 38l10 5-3 13" stroke="#8d8478" {...line(6)} /><path d="M18 36l2-13" stroke="#c8453c" {...line(11)} /><path d="M21 24l10 5" stroke="#c8453c" {...line(5)} />
      <circle cx="22" cy="12" r="7.500" fill="#cf9674" /><path d="M14 13q-2-11 8-11 8 0 8 8l-9 1-1 5h-5z" fill="#e39a2d" />
    </>}
    {rider && <>
      <path d="M29 38l13 4-2 15" stroke="#4d6c97" {...line(7)} /><path d="M39 60h6" stroke="#efe9df" {...line(5)} />
      <path d="M29 37l3-15" stroke={shirt} {...line(13)} /><path d="M34 23l9 9 9-3" stroke={shirt} {...line(5)} />
      <circle cx="37" cy="10" r="8" fill="#b87a56" /><path d="M28 12q-2-12 9-12 9 0 9 9l-10 1-1 5h-6z" fill="#cc0000" /><path d="M40 9h7" stroke={DARK} {...line(3)} />
    </>}
    <Wheel x={14} y={63} r={10} /><Wheel x={61} y={63} r={10} />
  </svg>
);
export const Bus = () => (
  <svg viewBox="0 0 196 92">
    <path d="M4 80V14Q4 6 12 6h168q9 0 10 9l2 34v31z" fill="#c8181d" /><path d="M4 50h188v7H4z" fill="#f6e7c8" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={12 + i * 28} y="17" width="23" height="24" rx="3" fill={GLASS} />)}
    {[[24, '#3f281c', '#3f7f74'], [80, '#59351f', '#f3eadb'], [109, '#4b2a1d', '#d9a13b']].map(([x, hair, top]) => (
      <g key={x}><path d={`M${Number(x) - 8} 41q1-8 8-8t8 8z`} fill={String(top)} /><circle cx={x} cy="28" r="5.5" fill="#b87a56" /><path d={`M${Number(x) - 6} 27q0-7 6-7t6 6q-7 0-12 1z`} fill={String(hair)} /></g>
    ))}
    <path d="M154 17h11v54h-11zM168 17h15q2 0 2 3l1 24h-18z" fill={GLASS} /><path d="M159.5 17v54" stroke="#c8181d" strokeWidth="2" />
    <text x="76" y="71" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="600">Pasyala</text>
    <path d="M186 62h6v8h-6z" fill="#ffe29a" /><path d="M4 62h4v9H4z" fill="#ffb3a8" /><Wheel x={36} y={80} r={11} /><Wheel x={140} y={80} r={11} />
  </svg>
);
