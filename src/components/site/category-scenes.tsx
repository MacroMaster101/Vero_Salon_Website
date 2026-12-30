/* The salon at work under "Your visit" on the price list, one drawing for each category:
   a hot towel and head massage, a blow-dry, a shave, and a bride's make-up. Same people
   as on the booking page (components/booking/salon-corner.tsx). Decorative, so hidden
   from screen readers. Movement: category-scenes.css. */
import { Head, INK, line, LONG, MESSY, Plant, SHORT, SKIN } from '@/components/booking/salon-corner';

const BLACK = '#37373f', RED = '#cc0000', FOAM = '#fff';

/** Someone from the team, standing: trousers, shirt and red apron. The arms are drawn with what they do. */
const Stylist = ({ x, hair, path }: { x: number; hair: string; path: string }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-7 140v44M7 140v44" stroke="#4a4a52" {...line(10)} /><path d="M-12 187h8M6 187h8" stroke="var(--jar)" {...line(6)} />
    <path d="M-17 88q17-9 34 0l3 58h-40z" fill={BLACK} stroke={BLACK} strokeWidth="3" strokeLinejoin="round" /><path d="M-10 99h20l5 48h-30z" fill={RED} /><path d="M-9 100l3-15M9 100l-3-15" stroke={RED} {...line(3)} /><path d="M-7 120H7v10H-7z" fill="#a30000" />
    <g className="vcs-nod"><Head x={0} y={64} hair={hair} path={path} /></g>
  </g>
);
/** The barber's chair from the front, with whoever sits in it under a cape. */
const Chair = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}><path d="M0 168v16M-20 188h40" stroke="var(--frame)" {...line(7)} /><path d="M-34 108h8v50h52v-50h8q4 0 4 5v53q0 6-6 6h-64q-6 0-6-6v-53q0-5 4-5z" fill="#8f1212" /></g>
);
const Cape = ({ x, fill = 'var(--cape)' }: { x: number; fill?: string }) => <path transform={`translate(${x} 0)`} d="M-14 100q14-7 28 0 14 5 18 56 1 6-5 6h-54q-6 0-5-6 4-51 18-56z" fill={fill} />;
const Bubble = ({ x, n, children }: { x: number; n: number; children: React.ReactNode }) => (
  <g transform={`translate(${x} 40)`}><g className={`vcs-pop is-${n}`}><circle r="17" fill="var(--cape)" /><g stroke={RED}>{children}</g></g></g>
);

/** Packages: lying back under a hot towel while the head is massaged; what is included pops up above. */
const Towel = () => <>
  <Bubble x={168} n={0}><g {...line(2.4)}><circle cx="-6" cy="6" r="3" /><circle cx="6" cy="6" r="3" /><path d="M-4 4L6-9M4 4L-6-9" /></g></Bubble>
  <Bubble x={212} n={1}><g {...line(2.4)}><path d="M-9-5H9v5H-9zM-7 0v7M-2.5 0v7M2.5 0v7M7 0v7" /></g></Bubble>
  <Bubble x={256} n={2}><path d="M0-10q8 9 8 13a8 8 0 0 1-16 0q0-4 8-13z" {...line(2.4)} /></Bubble>
  <Stylist x={84} hair="#3f281c" path={SHORT} />
  {/* the couch */}
  <path d="M206 156v28M182 188h48" stroke="var(--frame)" {...line(7)} /><path d="M128 122l52 30h52l38 22" stroke="#8f1212" {...line(19)} />
  <path d="M228 138l38 20" stroke="#58627a" {...line(15)} /><path d="M273 160l5-9" stroke="var(--jar)" {...line(8)} />
  <path d="M144 113l42 24 42 2" stroke="var(--cape)" {...line(25)} /><path d="M164 116l22 16 16 0" stroke="var(--jar)" {...line(8)} /><circle cx="206" cy="132" r="4.5" fill={SKIN} />
  <g transform="translate(124 99) rotate(-58)"><path d="M0 8v12" stroke={SKIN} {...line(8)} /><circle r="13" fill={SKIN} /><path d="M-13 0q-3-15 13-16 16 1 13 16-3-7-13-7t-13 7z" fill="#59351f" /><path d="M-12 3q2 5 6 4 6-2 12 0 4 1 6-4 1 13-12 13T-12 3z" fill="#59351f" /><path d="M-3 9q3 2.5 6 0" stroke="#f0d9cc" {...line(1.7)} />
    <path d="M-14-6q14-5 28 0v9q-14-4-28 0z" fill={FOAM} /><path d="M-13-1q13-4 26 0" stroke="#d6dfe4" {...line(1.4)} /></g>
  <g className="vcs-steam" stroke="var(--mirror)"><path d="M134 80q-5-7 0-13t0-13" {...line(3)} /><path className="is-1" d="M146 84q-5-7 0-13t0-13" {...line(3)} /></g>
  <g className="vcs-rub"><path d="M68 94l10 20 26-6" stroke={BLACK} {...line(9)} /><circle cx="108" cy="106" r="5" fill={SKIN} /><path d="M100 92l12-1" stroke={BLACK} {...line(9)} /><circle cx="117" cy="87" r="5" fill={SKIN} /></g>
  {/* rolled towels */}
  <path d="M296 142v46M330 142v46" stroke="var(--steel)" {...line(4)} /><path d="M290 144h46M290 172h46" stroke="var(--wood)" {...line(6)} />
  <g fill={FOAM} stroke="#d6dfe4" strokeWidth="1.5"><circle cx="302" cy="134" r="7" /><circle cx="316" cy="134" r="7" /><circle cx="309" cy="122" r="7" /></g><g stroke={RED} {...line(1.6)}><path d="M299 134a3 3 0 1 1 3 3M313 134a3 3 0 1 1 3 3M306 122a3 3 0 1 1 3 3" /></g><path d="M298 169v-13h11v13z" fill="#3f7f74" /><path d="M314 169v-17h10v17z" fill={RED} />
</>;

/** Hair: a blow-dry, the long hair flying. */
const BlowDry = () => <>
  <rect x="42" y="30" width="58" height="92" rx="29" fill="var(--frame)" /><rect x="47" y="35" width="48" height="82" rx="24" fill="var(--mirror)" /><path d="M58 84l24-28M64 95l24-28" stroke="#fff" {...line(4)} opacity=".6" />
  <path d="M264 66h62" stroke="var(--wood)" {...line(6)} /><path d="M272 63V44h10v19zM301 63V40h9v23z" fill={RED} /><path d="M286 63V49h11v14z" fill="var(--jar)" /><path d="M314 63V50h9v13z" fill="#3f7f74" />
  <Plant x={62} />
  <Stylist x={250} hair="#22130c" path={LONG} />
  <Chair x={150} /><Cape x={150} fill="#d9a13b" /><path d="M138 101q12 8 24 0" stroke="#b9822a" {...line(4)} />
  {/* the hair behind and flying away from the dryer */}
  <g className="vcs-fly"><path d="M144 66q-28-2-42 12-10 9-24 6 10 9 24 5-10 12-24 12 16 8 34-4 14-9 32-9z" fill="#4b2a1d" /></g>
  <Head x={150} y={80} hair="#4b2a1d" path="M-13 5q-5-20 11-21 17-1 16 17 0 5-2 9-1-11-6-15-8 6-15 4-3 2-4 6z" />
  <g className="vcs-air" stroke="var(--mirror)"><path d="M180 72h-10" {...line(3)} /><path className="is-1" d="M182 81h-13" {...line(3)} /><path className="is-2" d="M180 90h-10" {...line(3)} /></g>
  <g className="vcs-dry"><path d="M234 95l-14 12" stroke={BLACK} {...line(9)} /><path d="M220 107l-9-10" stroke={SKIN} {...line(7)} /><path d="M208 84l4 18" stroke="#a30000" {...line(8)} /><path d="M188 75h20q10 0 10 8t-10 8h-20z" fill={RED} /><path d="M184 76h6v14h-6z" fill="var(--frame)" /><circle cx="207" cy="83" r="4" fill="#ff8a7a" /><circle cx="211" cy="98" r="5" fill={SKIN} /></g>
  <path d="M266 95l9 21-13 12" stroke={BLACK} {...line(9)} /><circle cx="259" cy="129" r="4.5" fill={SKIN} /><path d="M258 129l-9-15" stroke="var(--jar)" {...line(4)} /><path d="M246 104l6 11" stroke="var(--wood)" {...line(9)} />
</>;

/** Beard: a shave with foam, beside the turning pole. */
const Shave = () => <>
  <rect x="40" y="26" width="56" height="42" rx="5" fill="var(--frame)" /><rect x="45" y="31" width="46" height="32" rx="3" fill="var(--cape)" /><path transform="translate(-8 -7)" d="M76 53q-4-5-9-1-5 5-9 1 1 9 9 9 6 0 9-5 3 5 9 5 8 0 9-9-4 4-9-1-5-4-9 1z" fill={INK} />
  {/* the pole on the wall */}
  <defs><clipPath id="vcs-pole"><rect x="281" y="58" width="22" height="70" /></clipPath></defs>
  <rect x="281" y="58" width="22" height="70" fill="#fff" /><g clipPath="url(#vcs-pole)"><g className="vsc-pole">{[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <path key={n} d={`M274 ${64 + n * 20}l36-18`} stroke={n % 2 ? '#2f5fa8' : RED} strokeWidth="8" />)}</g></g>
  <rect x="277" y="47" width="30" height="13" rx="5" fill={RED} /><rect x="277" y="126" width="30" height="13" rx="5" fill={RED} /><circle className="vsc-glow" cx="292" cy="40" r="8" fill="#ffd98a" />
  <Stylist x={118} hair="#59351f" path={MESSY} />
  <Chair x={196} /><Cape x={196} fill="#4d6c97" /><path d="M182 101q14 9 28 0" stroke="#fff" {...line(6)} />
  <Head x={196} y={80} hair="#22130c" path={SHORT} />
  {/* the foam, and the clean strip the razor leaves */}
  <g transform="translate(196 80)"><path d="M-13 1q3 4 7 3 6-3 12 0 4 1 7-3 3 9-2 13-3 5-11 5t-11-5q-5-4-2-13z" fill={FOAM} /><circle cx="-11" cy="8" r="4" fill={FOAM} /><circle cx="11" cy="8" r="4" fill={FOAM} /><circle cx="-5" cy="16" r="4.5" fill={FOAM} /><circle cx="5" cy="16" r="4.5" fill={FOAM} /><path d="M-4 7.500q4 3.5 8 0" stroke="#6b2f22" {...line(1.8)} /></g>
  <g className="vcs-shave"><path d="M134 95l18 13" stroke={BLACK} {...line(9)} /><path d="M152 108l15-10" stroke={SKIN} {...line(7)} /><path d="M168 98l-8-14" stroke="var(--wood)" {...line(4)} /><path d="M168 98l14-9" stroke="var(--steel)" {...line(4.5)} /><circle cx="168" cy="97" r="5" fill={SKIN} /></g>
  <path d="M102 95l-10 20 12 12" stroke={BLACK} {...line(9)} /><circle cx="106" cy="128" r="4.5" fill={SKIN} />
  <g className="vcs-float" fill={FOAM} stroke="#d6dfe4" strokeWidth="1"><circle cx="222" cy="92" r="4" /><circle className="is-1" cx="232" cy="84" r="2.8" /><circle className="is-2" cx="216" cy="78" r="3.2" /></g>
  {/* bowl and brush */}
  <path d="M252 152v36M242 188h20" stroke="var(--frame)" {...line(5)} /><path d="M236 151h32" stroke="var(--wood)" {...line(6)} /><path d="M240 135h24q0 13-12 13t-12-13z" fill={RED} /><path d="M239 135q2-7 7-4 4-7 9-1 7-4 9 5z" fill={FOAM} /><path d="M258 130l9-19" stroke="var(--wood)" {...line(5)} />
  <Plant x={62} />
</>;

const Flower = ({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) => <><circle cx={x} cy={y} r={r} fill="#fff" /><circle cx={x} cy={y} r={r / 2.6} fill="#ffd98a" /></>;
const Spark = ({ x, y, n }: { x: number; y: number; n: number }) => <g transform={`translate(${x} ${y})`}><path className={`vcs-spark is-${n}`} d="M0-8q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8z" fill="#e8b64c" /></g>;

/** Beauty: the last touches for a bride, in front of a lit mirror. */
const Bride = () => <>
  <g transform="translate(0 7)"><path d="M130 0q55 36 110 0" stroke="#3f8a5a" {...line(2)} />{[[139, 6], [152, 12], [168, 16], [185, 18], [202, 16], [218, 12], [231, 6]].map(([x, y]) => <Flower key={x} x={x!} y={y!} r={4} />)}<circle cx="130" r="3.5" fill="#e8b64c" /><circle cx="240" r="3.5" fill="#e8b64c" /></g>
  {/* mirror and dressing table */}
  <rect x="40" y="30" width="70" height="88" rx="12" fill="var(--frame)" /><rect x="52" y="42" width="46" height="64" rx="5" fill="var(--mirror)" /><path d="M60 82l20-24M66 92l20-24" stroke="#fff" {...line(4)} opacity=".6" />
  {[[46, 48], [46, 74], [46, 100], [104, 48], [104, 74], [104, 100], [62, 36], [88, 36]].map(([x, y], i) => <circle key={i} className={`vcs-bulb is-${i % 3}`} cx={x} cy={y} r="3.6" fill="#ffd98a" />)}
  <path d="M42 140v48M106 140v48" stroke="var(--wood)" {...line(6)} /><path d="M34 138h80" stroke="var(--wood)" {...line(8)} /><path d="M46 133v-9h7v9z" fill="var(--frame)" /><path d="M47 124v-7l5-3v10z" fill={RED} /><path d="M60 133v-13h10v13z" fill="#e7a4a0" /><path d="M78 133h20q0-7-10-7t-10 7z" fill="var(--jar)" /><circle cx="88" cy="122" r="6" fill="#e7a4a0" />
  <Stylist x={238} hair="#59351f" path={LONG} />
  <Chair x={158} />
  {/* the bride: ivory saree, gold and jasmine */}
  <circle cx="158" cy="60" r="11" fill="#22130c" /><Cape x={158} fill="#fbf1de" /><path d="M170 101q-18 30-37 47" stroke="#e8b64c" {...line(3)} /><path d="M176 108q-14 32-36 53" stroke="#e8b64c" {...line(2)} strokeDasharray="1 6" />
  <Head x={158} y={80} hair="#22130c" path="M-13 5q-4-21 13-21t13 21q-3-10-13-15-10 5-13 15z" />
  <path d="M158 65v6" stroke="#e8b64c" {...line(2)} /><circle cx="158" cy="73" r="2.2" fill="#e8b64c" /><path d="M150 98q8 8 16 0" stroke="#e8b64c" {...line(3)} /><circle cx="145.5" cy="87" r="2.4" fill="#e8b64c" /><circle cx="170.5" cy="87" r="2.4" fill="#e8b64c" /><path d="M154.5 86.600q3.5 3 7 0" stroke="#c4222c" {...line(2.4)} />
  {[[148, 55], [153, 50], [159, 48.5], [165, 51], [169, 56]].map(([x, y]) => <Flower key={x} x={x!} y={y!} />)}
  <g className="vcs-dab"><path d="M222 95l-16 12" stroke={BLACK} {...line(9)} /><path d="M206 107l-14-9" stroke={SKIN} {...line(7)} /><path d="M196 103l-12-11" stroke="var(--frame)" {...line(3)} /><path d="M184 92l-5-4" stroke="#e7a4a0" {...line(7)} /><circle cx="191" cy="98" r="5" fill={SKIN} /></g>
  <path d="M254 95l9 21-14 11" stroke={BLACK} {...line(9)} /><circle cx="246" cy="128" r="4.5" fill={SKIN} /><path d="M230 130h16" stroke="var(--frame)" {...line(6)} /><circle cx="234" cy="128" r="2.6" fill="#e7a4a0" /><circle cx="241" cy="128" r="2.6" fill="#c4222c" />
  <Spark x={128} y={62} n={0} /><Spark x={192} y={50} n={1} /><Spark x={124} y={98} n={2} />
  <path d="M296 188q-7-22 0-34h18q7 12 0 34z" fill="var(--pot)" /><g className="vsc-sway" style={{ transformOrigin: '305px 156px' }}><path d="M305 156v-30M305 154q-4-18-14-24M305 154q4-18 14-24" stroke="#3f8a5a" {...line(3)} /><circle cx="305" cy="122" r="8" fill="#ff8a7a" /><circle cx="290" cy="128" r="7" fill="#fff" /><circle cx="320" cy="128" r="7" fill="#e7a4a0" /></g>
</>;

/** On the wall above, when the space is tall (price-list.css decides). */
const Sign = () => (
  <g className="vcs-sign"><rect x="112" y="-92" width="136" height="56" rx="16" fill="var(--frame)" /><g className="vcs-neon"><rect x="118" y="-86" width="124" height="44" rx="11" stroke="#ff5a4d" {...line(2)} /><text x="180" y="-54" textAnchor="middle" fontSize="29" fontWeight="700" letterSpacing="-.5" fill="#ff5a4d">Vero</text></g></g>
);
const Lamps = () => (
  <svg className="vcs-lamps" viewBox="0 0 360 96">
    {[[76, 34], [180, 52], [284, 34]].map(([x, y], i) => (
      <g key={x} className={`vcs-lamp is-${i}`} style={{ transformOrigin: `${x}px 0` }}>
        <path d={`M${x} 0V${y}`} stroke="var(--frame)" {...line(2.5)} /><circle className="vsc-glow" cx={x} cy={y! + 19} r="7" fill="#ffd98a" /><path d={`M${x! - 21} ${y! + 18}q2-20 21-20t21 20z`} fill="#cc0000" />
      </g>
    ))}
  </svg>
);

const SCENES: Record<string, () => React.JSX.Element> = { packages: Towel, hair: BlowDry, grooming: Shave, beauty: Bride };

/** A category added later gets the first scene. */
export function CategoryScene({ category }: { category: string | undefined }) {
  const name = category && category in SCENES ? category : 'packages';
  const Scene = SCENES[name]!;
  return (
    <div className="vsc" aria-hidden="true">
      <div className="vsc__room" key={name}>
        <svg viewBox="0 0 360 214" preserveAspectRatio="xMidYMax meet"><Sign /><Scene /></svg>
        <Lamps />
      </div>
    </div>
  );
}
