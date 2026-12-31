// The drawn guests of the little scenes above the footer: one shape for the head and
// one for the body, so everyone on the site belongs to the same family.
// The head is about 90 wide around (0, 165); shoulders start near y 272.

import type { ReactNode } from 'react';

export type Guest = {
  skin: string; shade: string; shirt: string; hair: string; back?: string; front: string; size: number;
  lip?: string; flip?: boolean; extra?: 'beard' | 'glasses' | 'flower' | 'ties' | 'tash' | 'cap';
};

/** Hair behind the shoulders; draw it before the body. */
export function GuestBack({ g }: { g: Guest }) {
  return <>
    {g.extra === 'ties' && <g fill={g.hair}><circle cx="-62" cy="118" r="25" /><circle cx="62" cy="118" r="25" /><path d="M-52 128l12 10M52 128l-12 10" stroke="#e8443a" strokeWidth="9" strokeLinecap="round" /></g>}
    {g.back && <path d={g.back} fill={g.hair} />}
  </>;
}

/** The face with its hair. `look` moves the features sideways, for someone who walks that way; `glum` is a face before its haircut, `calm` one that is busy with something. */
export function GuestHead({ g, look = 0, glum = false, calm = false }: { g: Guest; look?: number; glum?: boolean; calm?: boolean }) {
  return <>
    <circle cx="-43" cy="182" r="9" fill={g.shade} /><circle cx="43" cy="182" r="9" fill={g.shade} />
    <path d="M-43 150C-43 98 43 98 43 150L41 186C37 222 17 238 0 238C-17 238-37 222-41 186Z" fill={g.skin} />
    {g.extra === 'beard' && <path d="M-42 176C-41 216-26 244 0 244C26 244 41 216 42 176C37 199 26 200 14 196Q0 191-14 196C-26 200-37 199-42 176Z" fill={g.hair} />}
    <g transform={look ? `translate(${look} 0)` : undefined}>
      {g.extra === 'tash' && <path d="M0 194C-8 188-24 192-28 202C-18 204-6 204 0 200C6 204 18 204 28 202C24 192 8 188 0 194Z" fill={g.hair} />}
      <path d="M-30 197h9M21 197h9" stroke="#e0665a" strokeOpacity=".4" strokeWidth="10" strokeLinecap="round" />
      {glum
        ? <g fill="none" stroke="#2a1a17" strokeWidth="4" strokeLinecap="round"><path d="M-28 154Q-19 154-11 159M28 154Q19 154 11 159" /><path d="M-18 172v5M18 172v5" strokeWidth="9" /></g>
        : calm
        ? <g fill="none" stroke="#2a1a17" strokeWidth="4" strokeLinecap="round"><path d="M-28 154Q-19 147-10 151M28 154Q19 147 10 151" /><path d="M-18 170v4M18 170v4" strokeWidth="10" /></g>
        : <g fill="none" stroke="#2a1a17" strokeWidth="4" strokeLinecap="round"><path d="M-28 156Q-19 148-10 153M28 156Q19 148 10 153" /><path d="M-25 175Q-18 165-11 175M11 175Q18 165 25 175" /></g>}
      <path d="M0 180Q5 190-2 192" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" />
      {glum
        ? <path d="M-10 216Q0 209 10 216" fill="none" stroke="#7a1f22" strokeWidth="5" strokeLinecap="round" />
        : calm
        ? <path d="M-11 209Q0 218 11 209" fill="none" stroke="#7a1f22" strokeWidth="5" strokeLinecap="round" />
        : <><path d="M-16 206Q0 211 16 206Q13 228 0 228Q-13 228-16 206Z" fill={g.lip ?? '#7a1f22'} /><path d="M-14 207Q0 211 14 207L12 213Q0 216-12 213Z" fill="#fff" /></>}
    </g>
    <path d={g.front} fill={g.hair} />
    {g.extra === 'cap' && <><path d="M-47 134C-50 84-26 74 0 74C26 74 50 84 47 134Q0 120-47 134Z" fill="#e8302a" /><path d="M4 126Q48 122 70 136Q60 146 6 138Z" fill="#b30f0f" /></>}
    {g.extra === 'glasses' && <g transform={look ? `translate(${look} 0)` : undefined} fill="none" stroke="#e8443a" strokeWidth="4"><circle cx="-18" cy="173" r="14" /><circle cx="18" cy="173" r="14" /><path d="M-4 173h8" /></g>}
    {g.extra === 'flower' && <g transform="translate(46 128)"><g fill="#ff5a4f"><circle cy="-11" r="8" /><circle cx="11" cy="-3" r="8" /><circle cx="7" cy="9" r="8" /><circle cx="-7" cy="9" r="8" /><circle cx="-11" cy="-3" r="8" /></g><circle r="6" fill="#ffd166" /></g>}
  </>;
}

/** A guest from head to toe, about 480 high; the ground is at y 545. */
export type FullGuest = Guest & {
  legs: string; shoe: string;
  /** a knee-length dress, or one to the floor */ skirt?: boolean | 'long';
  /** the stylists' red apron */ apron?: boolean;
  /** what the clothes are like, with a second colour */ wear?: 'stripes' | 'collar' | 'dots' | 'saree' | 'sarong' | 'open'; trim?: string;
  /** held in one arm */ with?: 'bag' | 'baby';
};
export const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function Leg({ w, far }: { w: FullGuest; far?: boolean }) {
  return (
    <g transform={`translate(${far ? 14 : -10} 396)`}><g className={`fs-thigh${far ? ' is-far' : ''}`}>
      <path d="M0 0V58" stroke={w.legs} strokeWidth="32" {...round} />
      <g transform="translate(0 58)"><g className={`fs-shin${far ? ' is-far' : ''}`}>
        <path d="M0 0V52" stroke={w.legs} strokeWidth="26" {...round} />
        <path d="M-2 68h22" stroke={w.shoe} strokeWidth="22" {...round} />
      </g></g>
      {far && <path d="M0 0V58" stroke="#000" strokeOpacity=".14" strokeWidth="32" {...round} />}
    </g></g>
  );
}

const ARMS = {
  swing: ['M0 0L-4 46L12 88', 'M0 0L-4 40'],
  wave: ['M0 0L-34-30L-46-86', 'M0 0L-26-23'],
  hip: ['M0 0L-38 40L-6 84', 'M0 0L-32 34'],
  /* down at the side, and up to a grown-up's hand */
  hold: ['M0 0L7 44L16 84', 'M0 0L6 38'],
  /* at work on someone to the left, and on a drum */
  work: ['M0 0L-30 10L-74-22', 'M0 0L-24 8'],
  drum: ['M0 0L-22 46L-10 84', 'M0 0L-20 38'],
  reach: ['M0 0L-20-2L-40-14', 'M0 0L-12-1'],
  /* holding something up in front */
  lift: ['M0 0L-26 22L-68-22', 'M0 0L-22 18'],
} as const;
/** The near arm is on the left. Only `swing` goes with the step; `hold` (far arm) and `reach` (near arm) meet when a child stands 100 to the right. */
export function Arm({ w, far, pose = 'swing' }: { w: FullGuest; far?: boolean; pose?: keyof typeof ARMS }) {
  const [skin, sleeve] = ARMS[pose];
  return (
    <g transform={`translate(${far ? 44 : -44} 296)${far && pose !== 'swing' && pose !== 'hold' ? ' scale(-1 1)' : ''}`}><g className={pose === 'swing' ? `fs-arm${far ? ' is-far' : ''}` : `fs-${pose}`}>
      <path d={skin} stroke={w.skin} strokeWidth="20" {...round} />
      <path d={sleeve} stroke={w.shirt} strokeWidth="30" {...round} />
      {pose === 'wave' && <path d="M-58-98v-12M-47-102v-14M-36-98v-12" stroke={w.skin} strokeWidth="9" {...round} />}
    </g></g>
  );
}

/** The pattern on the clothes. */
function Wear({ w }: { w: FullGuest }) {
  const c = w.trim ?? '#fff1e6';
  if (w.wear === 'stripes') return <path d="M-53 316H53M-51 344H51M-49 372H49" stroke={c} strokeWidth="11" />;
  if (w.wear === 'collar') return <><path d="M-24 266L0 300L24 266L32 280L10 312L0 300L-10 312L-32 280Z" fill={c} /><path d="M0 322v2M0 348v2M0 374v2" stroke={c} strokeWidth="7" {...round} /></>;
  if (w.wear === 'dots') return <g fill={c}>{[[-28, 308], [22, 316], [-6, 336], [-32, 362], [28, 356], [-2, 384], ...(w.skirt ? [[-40, 412], [34, 408], [-8, 432], [-52, 456], [46, 450], [18, 466]] : [])].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="7" />)}</g>;
  if (w.wear === 'open') return <><path d="M-15 268Q0 280 15 268L22 408Q0 412-22 408Z" fill={c} /></>;
  if (w.wear === 'saree') return <><path d="M52 292C18 326-22 352-45 366L-44 390C0 372 44 338 57 312Z" fill={c} /><path d="M-82 520Q0 538 82 520" fill="none" stroke={c} strokeWidth="12" /><path d="M-10 384L-24 516M16 380L8 518" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="5" /></>;
  if (w.wear === 'sarong') return <><path d="M-48 398Q0 412 48 398L54 516Q0 528-54 516Z" fill={c} /><path d="M-53 494Q0 506 53 494M10 404L16 520" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="6" /></>;
  return null;
}

export function Body({ w }: { w: FullGuest }) {
  return <>
    <path d="M-17 214H17V280Q0 294-17 280Z" fill={w.shade} />
    {w.skirt === 'long' ? <path d="M-54 292C-52 274-34 270-19 266Q0 282 19 266C34 270 52 274 54 292L42 372C54 430 76 490 84 534Q0 552-84 534C-76 490-54 430-42 372Z" fill={w.shirt} />
      : w.skirt ? <path d="M-56 292C-54 274-34 270-19 266Q0 282 19 266C34 270 54 274 56 292L44 372C54 410 70 440 78 474Q0 494-78 474C-70 440-54 410-44 372Z" fill={w.shirt} />
      : <path d="M-58 294C-56 274-34 270-19 266Q0 282 19 266C34 270 56 274 58 294L48 404Q0 416-48 404Z" fill={w.shirt} />}
    <Wear w={w} />
    {w.with === 'bag' && <><path d="M-34 272L46 386" stroke="#6d4427" strokeWidth="7" {...round} /><path d="M22 378H74L80 430Q48 440 16 430Z" fill="#8a5a34" /><path d="M38 392h20" stroke="#f0c987" strokeWidth="6" {...round} /></>}
    {w.apron && <><path d="M-26 270V318M26 270V318" stroke="#e8302a" strokeWidth="9" {...round} /><path d="M-32 314H32L44 356L48 446Q0 458-48 446L-44 356Z" fill="#e8302a" /><path d="M-24 384H24V404Q0 412-24 404Z" fill="#b30f0f" /></>}
  </>;
}

const Baby = ({ w }: { w: FullGuest }) => <>
  <circle cx="26" cy="300" r="23" fill={w.skin} /><path d="M4 296Q4 274 26 274T48 296Q26 286 4 296Z" fill="#5b382c" /><path d="M17 303q3-4 6 0M31 303q3-4 6 0M23 312q4 4 8 0" stroke="#2a1a17" strokeWidth="3" {...round} />
  <path d="M-6 322Q20 306 52 318Q56 366 22 376Q-14 372-6 322Z" fill={w.trim ?? '#fff1e6'} /><path d="M-44 296L-46 344L18 364" stroke={w.skin} strokeWidth="20" {...round} /><path d="M-44 296L-46 336" stroke={w.shirt} strokeWidth="30" {...round} />
</>;

/** Someone in a salon chair, seen from the front; same space and ground as Standing. `head` replaces the hair on top. */
export function Seated({ w, cape = true, head, children }: { w: FullGuest; cape?: boolean; head?: ReactNode; children?: ReactNode }) {
  const leg = w.skirt ? w.skin : w.legs;
  return <>
    <path d="M0 470V536M-44 542H44" stroke="#8b8580" strokeWidth="14" {...round} />
    <path d="M-72 480V270Q-72 244-46 244H46Q72 244 72 270V480Q72 494 58 494H-58Q-72 494-72 480Z" fill="#8f1212" />
    <g transform="translate(0 66)">
      <GuestBack g={w} /><Body w={{ ...w, skirt: undefined, with: undefined }} />
      <path d="M-26 400V452M26 400V452" stroke={leg} strokeWidth="32" {...round} /><path d="M-30 466h10M22 466h10" stroke={w.shoe} strokeWidth="22" {...round} />
      <path d="M-46 384H46Q54 384 54 398V414Q54 428 40 428H-40Q-54 428-54 414V398Q-54 384-46 384Z" fill={w.skirt ? w.shirt : w.legs} />
      {cape && <><path d="M-24 262Q0 280 24 262C64 276 78 330 82 420Q0 442-82 420C-78 330-64 276-24 262Z" fill="#fff" /><path d="M-24 262Q0 280 24 262" stroke="#e8302a" strokeWidth="9" {...round} /><path d="M-42 306L-54 414M42 306L54 414M0 296V424" stroke="#dcd0c6" strokeWidth="5" {...round} /></>}
      <GuestHead g={w} />{head}
    </g>
    {children}
  </>;
}

export type Pose = { near?: keyof typeof ARMS; far?: keyof typeof ARMS; glum?: boolean; calm?: boolean };
/** Someone from head to toe, for inside an svg. Children are drawn on top, in the same 220 x 510 space. */
export function Standing({ w, near = 'swing', far = 'swing', glum, calm, children }: { w: FullGuest; children?: ReactNode } & Pose) {
  const behind = far === 'swing' || far === 'hold';
  return (
    <g className="fs-bob">
      <GuestBack g={w} />
      {behind && <Arm w={w} far pose={far} />}
      {w.skirt !== 'long' && <><Leg w={w} far /><Leg w={w} /></>}
      <Body w={w} />
      {!behind && <Arm w={w} far pose={far} />}
      {w.with === 'baby' ? <Baby w={w} /> : <Arm w={w} pose={near} />}
      <GuestHead g={w} look={7} glum={glum} calm={calm} />
      {children}
    </g>
  );
}
export function Figure(props: { w: FullGuest; children?: ReactNode } & Pose) {
  return <svg viewBox="-110 40 220 510"><Standing {...props} /></svg>;
}

/** People who walk together. `at` is how far right of the first one they are; everyone's size counts, feet stay on the ground. */
export type Party = ({ w: FullGuest; at: number } & Pose)[];
export const partyWide = (people: Party) => (220 + people[people.length - 1]!.at) / 220;
export function Group({ people, draw }: { people: Party; /** draws a person in another way */ draw?: (p: Party[number]) => ReactNode }) {
  return (
    <svg viewBox={`-110 40 ${220 + people[people.length - 1]!.at} 510`}>
      {people.map((p, i) => <g key={i} transform={`translate(${p.at} ${Math.round(545 * (1 - p.w.size))}) scale(${p.w.size})`}>{draw ? draw(p) : <Standing {...p} />}</g>)}
    </svg>
  );
}
/** Stands with the feet on the ground, whatever their size. */
export const At = ({ x, size = 1, children }: { x: number; size?: number; children: ReactNode }) => <g transform={`translate(${x} ${Math.round(545 * (1 - size))}) scale(${size})`}>{children}</g>;
