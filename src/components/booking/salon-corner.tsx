/* A corner of the salon under the visit card, different on each step: a haircut while
   they choose, the waiting sofa while they pick a time, the front desk while they fill
   in their details. Only where the card leaves enough room. Decorative, so hidden from
   screen readers. Movement: salon-corner.css. */

export const SKIN = '#b87a56', INK = '#22130c';
export const line = (w: number) => ({ fill: 'none', strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const;

/** A smiling head seen from the front, 24 wide; the hair goes over it. */
export const Head = ({ x, y, hair, path, beard }: { x: number; y: number; hair: string; path: string; beard?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 8v10" stroke={SKIN} {...line(8)} /><circle r="12" fill={SKIN} /><circle cx="-12" cy="1" r="2.3" fill={SKIN} /><circle cx="12" cy="1" r="2.3" fill={SKIN} />
    {beard && <path d="M-12 1q2 5 6 3 6-2 12 0 4 2 6-3 1 14-12 14T-12 1z" fill={hair} />}
    <path className="vsc-blink" d="M-4.5-.5v1M4.5-.5v1" stroke={INK} {...line(2.8)} />
    <path d="M-4 6.5q4 3.5 8 0" stroke={beard ? '#f0d9cc' : '#6b2f22'} {...line(1.7)} /><path d={path} fill={hair} />
  </g>
);
export const SHORT = 'M-13 0q-3-14 11-15 15-1 15 9 0 3-1 6-1-7-4-8-7 3-15 1-4 1-6 7z';
export const LONG = 'M-12 22q-7-6-4-22 1-16 16-16t16 16q3 16-4 22-4 1-6-1 6-10 4-19-11 0-15-7-2 6-6 8-1 9 5 18-2 2-6 1z';
export const MESSY = 'M-13 3q-6-5-2-9-3-6 3-7 1-6 7-4 5-5 10 0 7-1 7 5 5 2 1 7 3 4-1 8l-3-7-6-3-9 2-5 2z';
export const Plant = ({ x, y = 190 }: { x: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`}><g className="vsc-sway"><path d="M0-26q-16-22-9-40 12 12 9 40 8-32 22-32 2 22-22 32 0-14 0-54 10 20 0 54z" fill="#3f8a5a" /></g><path d="M-14-28h28l-4 28h-20z" fill="var(--pot)" /></g>
);
/** Asleep on the floor; now and then the tail moves. */
const Cat = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 190)`} fill="#d98f45"><g className="vsc-breathe"><path d="M-24 0q-4-20 16-21 24-1 26 21z" /></g>
    <path className="vsc-tail" d="M18-3q14 2 16-9" stroke="#d98f45" {...line(6)} /><path d="M-32-2q-4-9 0-19l5 4h6l5-4q4 10 0 19-8 5-16 0z" /><path d="M-29-8l3 1M-23-7l3-1" stroke={INK} {...line(1.4)} /></g>
);

const Haircut = () => <>
  <g className="vsc-wall"><rect x="36" y="34" width="76" height="92" rx="38" fill="var(--frame)" /><rect x="41" y="39" width="66" height="82" rx="33" fill="var(--mirror)" /><path d="M58 92l30-34M66 102l30-34" stroke="#fff" {...line(5)} opacity=".6" />
  <path d="M268 82h72M268 122h72" stroke="var(--wood)" {...line(6)} />
  <path d="M278 79V61h10v18zM293 79V54h9v25zM307 79V64h13v15z" fill="#cc0000" /><path d="M325 79V58h9v21zM278 119v-14h16v14zM318 119v-22h12v22z" fill="var(--jar)" /><path d="M300 119V99h11v20z" fill="#3f7f74" />
  <path d="M180 0v22" stroke="var(--frame)" strokeWidth="2" /><path d="M160 36q20-28 40 0z" fill="#cc0000" /><circle className="vsc-glow" cx="180" cy="38" r="5" fill="#ffd98a" /></g>
  {/* the stylist, behind and beside the chair */}
  <path d="M224 140v44M238 140v44" stroke="#4a4a52" {...line(10)} /><path d="M219 187h8M237 187h8" stroke="var(--jar)" {...line(6)} />
  <g className="vsc-lean">
    <path d="M214 86q17-9 35 0l3 60h-41z" fill="#37373f" stroke="#37373f" strokeWidth="3" strokeLinejoin="round" /><path d="M221 98h21l5 50h-31z" fill="#cc0000" /><path d="M222 99l3-15M241 99l-3-15" stroke="#cc0000" {...line(3)} />
    <path d="M247 92l9 22-14 12" stroke="#37373f" {...line(9)} /><circle cx="241" cy="127" r="4.5" fill={SKIN} />
    <Head x={231} y={62} hair="#3f281c" path={SHORT} />
    <g className="vsc-cut"><path d="M216 92l-14 5" stroke="#37373f" {...line(9)} /><path d="M202 97l-11-10" stroke={SKIN} {...line(7)} /><circle cx="190" cy="86" r="5" fill={SKIN} />
      <g transform="translate(188 83)" stroke="var(--steel)"><path className="vsc-blade" d="M0 0l-17-9" {...line(2.6)} /><path className="vsc-blade is-low" d="M0 0l-18-4" {...line(2.6)} /></g></g>
  </g>
  {/* the chair and the customer under the cape */}
  <path d="M158 168v16M138 188h40" stroke="var(--frame)" {...line(7)} /><path d="M124 104h8v52h52v-52h8q4 0 4 5v55q0 6-6 6h-64q-6 0-6-6v-55q0-5 4-5z" fill="#8f1212" /><path d="M134 172h48" stroke="var(--frame)" {...line(6)} />
  <path d="M144 96q14-7 28 0 14 5 18 58 1 6-5 6h-54q-6 0-5-6 4-53 18-58z" fill="var(--cape)" /><path d="M146 97q12 8 24 0" stroke="#cc0000" {...line(4)} />
  <Head x={158} y={76} hair="#59351f" path={MESSY} beard />
  {[[146, 0], [170, 1], [178, 2]].map(([x, n]) => <path key={x} className={`vsc-hair is-${n}`} d={`M${x} 70q4 1 5 5`} stroke="#59351f" {...line(3)} />)}
  <Cat x={64} />
</>;

const Waiting = () => <>
  <g className="vsc-wall"><g transform="translate(282 62)"><circle r="31" fill="var(--frame)" /><circle r="26" fill="var(--cape)" /><path d="M0-21v3M0 18v3M-21 0h3M18 0h3" stroke={INK} {...line(2.4)} />
    <path className="vsc-hour" d="M0 0v-12" stroke={INK} {...line(4)} /><path className="vsc-minute" d="M0 0v-18" stroke="#cc0000" {...line(2.6)} /><circle r="3" fill="#cc0000" /></g>
  <rect x="54" y="26" width="58" height="48" rx="5" fill="var(--frame)" /><rect x="59" y="31" width="48" height="38" rx="3" fill="var(--cape)" /><path d="M73 40l19 19M92 40L73 59" stroke="#cc0000" {...line(3)} /><circle cx="72" cy="62" r="4" stroke="#cc0000" {...line(2.6)} /><circle cx="93" cy="62" r="4" stroke="#cc0000" {...line(2.6)} /></g>
  <path d="M58 122q0-20 20-20h142q20 0 20 20v44H58z" fill="#a81616" /><path d="M149 106v46" stroke="#7d0f0f" strokeWidth="2.5" />
  {/* reading, and humming along */}
  <path d="M96 156v28M114 156v28" stroke={SKIN} {...line(9)} /><path d="M92 187h7M113 187h7" stroke="#9c1f1f" {...line(6)} /><path d="M90 112q15-9 30 0l7 50H83z" fill="#d9a13b" stroke="#d9a13b" strokeWidth="3" strokeLinejoin="round" />
  <g className="vsc-nod"><Head x={105} y={88} hair="#4b2a1d" path={LONG} /></g>
  <path d="M89 116l-4 18 12 6M121 116l4 18-12 6" stroke="#d9a13b" {...line(8)} /><path d="M84 124l21 5 21-5v24l-21 5-21-5z" fill="#3f7f74" /><path className="vsc-page" d="M105 129l20-5v24l-20 5z" fill="#5fa195" />
  {/* the boy, feet swinging above the floor */}
  <g className="vsc-kick"><path d="M182 156v18" stroke="#58627a" {...line(8)} /><path d="M181 177h7" stroke="var(--jar)" {...line(6)} /></g><g className="vsc-kick is-other"><path d="M196 156v18" stroke="#58627a" {...line(8)} /><path d="M195 177h7" stroke="var(--jar)" {...line(6)} /></g>
  <path d="M177 128q12-8 24 0l3 32h-30z" fill="#4a7fa8" stroke="#4a7fa8" strokeWidth="3" strokeLinejoin="round" /><path d="M176 132l-6 18" stroke="#4a7fa8" {...line(7)} /><circle cx="169" cy="153" r="4" fill={SKIN} />
  <Head x={189} y={108} hair="#4b2a1d" path={MESSY} />
  <g transform="translate(202 132)"><g className="vsc-wave"><path d="M0 0l12-12" stroke="#4a7fa8" {...line(7)} /><path d="M12-12l3-12" stroke={SKIN} {...line(6)} /><circle cx="16" cy="-27" r="4.5" fill={SKIN} /></g></g>
  <path d="M46 132q0-8 9-8t9 8v46H46zM234 132q0-8 9-8t9 8v46h-18z" fill="#c21d1d" /><path d="M56 180v8M242 180v8" stroke="var(--frame)" {...line(5)} />
  <Plant x={318} />
</>;

const Desk = () => <>
  <g className="vsc-wall"><path d="M40 58h84M40 98h84" stroke="var(--wood)" {...line(6)} /><path d="M50 55V36h10v19zM66 55V30h9v25zM98 95V78h16v17z" fill="#cc0000" /><path d="M82 55V40h14v15zM50 95V74h9v21z" fill="var(--jar)" /><path d="M66 95V80h14v15z" fill="#3f7f74" />
  <path d="M296 0v20" stroke="var(--frame)" strokeWidth="2" /><path d="M276 34q20-28 40 0z" fill="#cc0000" /><circle className="vsc-glow" cx="296" cy="36" r="5" fill="#ffd98a" /></g>
  {/* behind the desk: writes the visit down and waves */}
  <path d="M176 92q17-9 35 0l4 48h-43z" fill="#37373f" stroke="#37373f" strokeWidth="3" strokeLinejoin="round" /><path d="M183 104h21l3 40h-27z" fill="#cc0000" /><path d="M184 105l3-15M203 105l-3-15" stroke="#cc0000" {...line(3)} />
  <g className="vsc-nod"><Head x={193} y={68} hair="#4b2a1d" path={LONG} /></g>
  <g transform="translate(210 97)"><g className="vsc-wave"><path d="M0 0l16-12" stroke="#37373f" {...line(9)} /><path d="M16-12l3-15" stroke={SKIN} {...line(7)} /><circle cx="20" cy="-31" r="5" fill={SKIN} /></g></g>
  <g className="vsc-write"><path d="M177 98l-7 20 14 9" stroke="#37373f" {...line(9)} /><circle cx="186" cy="128" r="4.5" fill={SKIN} /><path d="M188 130l7-15" stroke="#d9a13b" {...line(3)} /></g>
  {/* the desk */}
  <path d="M150 139h66l5 0" stroke="var(--cape)" {...line(5)} /><rect x="116" y="140" width="196" height="50" rx="6" fill="#a81616" /><path d="M108 142h212" stroke="var(--wood)" {...line(9)} /><text x="214" y="173" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="600" letterSpacing="-.3">Vero Salon</text>
  <path d="M240 137h30M255 137v-8" stroke="var(--frame)" {...line(4)} /><rect x="234" y="98" width="42" height="31" rx="4" fill="var(--frame)" /><g className="vsc-booked"><circle cx="255" cy="113" r="10" fill="#2f9a63" /><path d="M250 113l4 4 7-8" stroke="#fff" {...line(2.8)} /></g>
  <path d="M291 137q-4-14 0-20h12q4 6 0 20z" fill="var(--jar)" /><path d="M297 118q-10-12-7-22 8 4 7 22 3-22 12-22 1 12-12 22z" fill="#3f8a5a" /><circle cx="289" cy="94" r="5" fill="#ff8a7a" /><circle cx="310" cy="94" r="5" fill="#ffd98a" /><circle cx="299" cy="88" r="5" fill="#fff" />
  {/* the customer, just in */}
  <path d="M58 142v42M73 142v42" stroke="#4d6c97" {...line(10)} /><path d="M53 187h8M72 187h8" stroke="var(--jar)" {...line(6)} /><path d="M49 96q16-9 33 0l2 50H47z" fill="#e0bd8a" stroke="#e0bd8a" strokeWidth="3" strokeLinejoin="round" />
  <Head x={65} y={72} hair="#59351f" path={MESSY} beard /><path d="M50 100l-5 24 3 12" stroke="#e0bd8a" {...line(8)} /><circle cx="48" cy="139" r="4.5" fill={SKIN} />
  <g transform="translate(81 101)"><g className="vsc-ring"><path d="M0 0l18 14" stroke="#e0bd8a" {...line(8)} /><path d="M18 14l18 7" stroke={SKIN} {...line(7)} /><circle cx="38" cy="22" r="4.5" fill={SKIN} /></g></g>
  <path d="M117 137q0-11 11-11t11 11z" fill="#e8b64c" /><path d="M128 126v-3" stroke="#e8b64c" {...line(4)} /><g className="vsc-ding" stroke="#e8b64c"><path d="M112 118l-5-5M128 113v-7M144 118l5-5" {...line(2.6)} /></g>
</>;

const SCENES = [Haircut, Waiting, Desk];

export function SalonCorner({ step }: { step: number }) {
  const Scene = SCENES[step];
  return Scene ? <div className="vsc" aria-hidden="true"><div className="vsc__room" key={step}><svg viewBox="0 0 360 214"><Scene /></svg></div></div> : null;
}

/** Only the people of that corner, beside the title on phones: what hangs on the wall (.vsc-wall) stays out. */
const PEOPLE = ['26 42 236 150', '44 66 216 126', '36 50 286 142'];
export function StepPeople({ step }: { step: number }) {
  const Scene = SCENES[step];
  return Scene ? <div className="vsc-people" aria-hidden="true"><svg viewBox={PEOPLE[step]} preserveAspectRatio="xMaxYMax meet"><Scene /></svg></div> : null;
}

/** A Vero stylist with a barber pole and the tool trolley, for the room under the categories. */
/** `id`: each copy on the page needs its own. */
const Pals = ({ id, view = '0 0 200 172' }: { id: string; view?: string }) => (
  <svg viewBox={view}>
    <defs><clipPath id={id}><rect x="18" y="66" width="20" height="62" rx="3" /></clipPath></defs>
    <path d="M6 165h188" stroke="var(--floor)" {...line(6)} />
    {/* the pole */}
    <path d="M28 138v22M17 161h22" stroke="var(--steel)" {...line(6)} /><rect x="18" y="66" width="20" height="62" fill="#fff" />
    <g clipPath={`url(#${id})`}><g className="vsc-pole">{[0, 1, 2, 3, 4, 5, 6].map((n) => <path key={n} d={`M12 ${72 + n * 20}l32-16`} stroke={n % 2 ? '#2f5fa8' : '#cc0000'} strokeWidth="8" />)}</g></g>
    <rect x="14" y="125" width="28" height="13" rx="5" fill="#cc0000" /><rect x="14" y="56" width="28" height="13" rx="5" fill="#cc0000" /><circle cx="28" cy="49" r="8" fill="#ffd98a" />
    {/* the stylist */}
    <path d="M91 118v38M108 118v38" stroke="#4a4a52" {...line(11)} /><path d="M86 161h9M107 161h9" stroke="var(--jar)" {...line(6)} />
    <path d="M82 74q17-10 35 0l3 50H79z" fill="#45454f" stroke="#45454f" strokeWidth="3" strokeLinejoin="round" /><path d="M89 88h21l5 46H84z" fill="#cc0000" /><path d="M90 89l3-16M109 89l-3-16" stroke="#cc0000" {...line(3)} /><path d="M92 110h15v10H92z" fill="#a30000" /><path d="M96 110v-7M102 110v-9" stroke="var(--jar)" {...line(3)} />
    <path d="M116 79l9 21-10 13" stroke="#45454f" {...line(9)} /><circle cx="112" cy="116" r="4.5" fill={SKIN} />
    <g className="vsc-nod"><Head x={99} y={48} hair="#3f281c" path={SHORT} /></g>
    <g transform="translate(84 80)"><g className="vsc-hello"><path d="M0 0l-15-13" stroke="#45454f" {...line(9)} /><path d="M-15-13l-3-14" stroke={SKIN} {...line(7)} />
      <g transform="translate(-18 -33)"><g stroke="var(--steel)"><path className="vsc-blade" d="M0 0l-6-20" {...line(3)} /><path className="vsc-blade is-low" d="M0 0l6-20" {...line(3)} /></g><circle r="5.5" fill={SKIN} /></g></g></g>
    {/* the trolley */}
    <path d="M140 104v48M184 104v48" stroke="var(--steel)" {...line(4)} /><path d="M136 106h52M136 134h52" stroke="var(--wood)" {...line(6)} /><circle cx="142" cy="158" r="4.5" fill="var(--steel)" /><circle cx="182" cy="158" r="4.5" fill="var(--steel)" />
    <path d="M143 103V85h11v18zM146 85v-6h5v6z" fill="#cc0000" /><path d="M158 103V89h10v14z" fill="var(--jar)" /><path d="M161 89V76M165 89V72" stroke="#3f7f74" {...line(3)} /><path d="M172 103V81h11v22z" fill="#3f7f74" /><path d="M143 131v-12h18v12z" fill="var(--cape)" /><path d="M143 125h18" stroke="#cc0000" strokeWidth="2.5" /><path d="M167 131v-14h15v14z" fill="#a30000" />
  </svg>
);
export const SalonMascots = () => <div className="vsc-pals" aria-hidden="true"><Pals id="vsc-pole" /></div>;
/** The stylist waving from the top of the phone summary. */
export const PanelPicture = () => <div className="vbk__hello" aria-hidden="true"><Pals id="vsc-pole-panel" view="54 34 76 131" /></div>;
/** The same stylist with the pole and the trolley, on the ticket. */
export const TicketPicture = () => <div className="vbk-ticket__pals" aria-hidden="true"><Pals id="vsc-pole-ticket" /></div>;
