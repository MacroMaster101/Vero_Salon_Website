import type { CSSProperties } from 'react';
import { HOME } from './cast';
import { Arm, Body, Group, GuestBack, GuestHead, Leg, partyWide, round, type Party } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground } from './set-pieces';
import { ToolArt } from '@/components/site/splash-tools';

/**
 * The home page's scene above the footer: families and friends with messy hair walk into the
 * salon's makeover booth from the left, it shakes, tools fly out of the roof, and
 * they walk out on the right with fresh hair, waving. Decoration only.
 * Styles and timing: footer-scenes.css (.vmake).
 */
/* hair that has not seen a comb: tufts sticking out all around, one longer than the other */
const MOP = 'M-44 178L-66 190L-56 168L-84 166L-60 148L-88 132L-60 126L-78 98L-50 104L-54 70L-32 86L-20 52L-6 80L14 44L18 78L46 56L38 88L70 78L54 106L86 108L62 128L90 146L60 150L78 174L54 168L58 188L44 176L42 146L34 162L24 138L14 160L4 136L-10 164L-16 138L-30 158L-32 140L-42 152Z';
const WILD = 'M0 66L-46 72L-72 104L-66 128L-98 138L-74 158L-104 184L-76 190L-100 222L-72 220L-84 256L-58 240L-54 274L-34 250H34L50 278L56 242L86 252L72 218L102 226L78 190L106 178L76 160L96 132L66 128L74 100L44 70Z';
const SHAG = 'M-43 170L-58 196L-46 204L-56 232L-36 230L-36 256L-20 244L-8 270L4 246L20 264L24 242L44 246L42 224L58 218L46 200L56 186L43 170C38 194 26 200 14 196Q0 190-14 196C-26 200-38 194-43 170Z';

const LEAF = <g transform="translate(48 84) rotate(24)"><path d="M0 22C-14 6-8-12 6-22C16-6 14 12 0 22Z" fill="#5fa56b" /><path d="M0 26L5-10" stroke="#3d7a4a" strokeWidth="3" fill="none" /></g>;

/** The same party twice, before and after; only the hair, the face and the first one's arm change. */
function Walkers({ people }: { people: Party }) {
  return <Group people={people} draw={(p) => {
    const { w, near = 'swing', far = 'swing' } = p, first = p.at === 0, grown = w.size > .7;
    const messy = { ...w, back: w.back && WILD, front: MOP, extra: undefined };
    const behind = far === 'swing' || far === 'hold';
    return (
      <g className="fs-bob">
        <g className="vmake__before"><GuestBack g={messy} /></g><g className="vmake__after"><GuestBack g={w} /></g>
        {behind && <Arm w={w} far pose={far} />}
        {w.skirt !== 'long' && <><Leg w={w} far /><Leg w={w} /></>}
        <Body w={w} />
        <g className="vmake__before"><Arm w={w} pose={near} />{!w.back && grown && <path d={SHAG} fill={w.hair} />}<GuestHead g={messy} look={7} glum />{w.extra === 'flower' && LEAF}</g>
        <g className="vmake__after"><GuestHead g={w} look={7} /><Arm w={w} pose={first ? 'wave' : near} />
          {first && <g className="vmake__glint" fill="#f5a524"><path d="M78 92l6 16 16 6-16 6-6 16-6-16-16-6 16-6Z" /><path d="M-76 70l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" /></g>}
        </g>
      </g>
    );
  }} />;
}

/** Red front, a round-topped mirror that lights up, bulbs around it and the salon's name on the roof. */
function Booth() {
  const bulbs = [[-62, 330], [-62, 282], [-62, 234], [-54, 188], [-32, 156], [0, 145], [32, 156], [54, 188], [62, 234], [62, 282], [62, 330]];
  return (
    <svg viewBox="-130 0 260 420" className="vmake__booth">
      <g className="vmake__shake">
        <path d="M-108 420V96Q-108 70-82 70H82Q108 70 108 96V420Z" fill="#b30f0f" />
        <path d="M-108 420V96Q-108 70-82 70H-74V420ZM108 420V96Q108 70 82 70H74V420Z" fill="#8f0c0c" />
        <path d="M-108 384H108V420H-108Z" fill="#6f0909" />
        <path d="M-72 362V214C-72 118 72 118 72 214V362Z" fill="#2a1512" />
        <path d="M-52 350V216C-52 146 52 146 52 216V350Z" className="vmake__glass" />
        {/* the stylist at work, seen as a shadow on the glass */}
        <g className="vmake__shadow">
          <path d="M-46 350C-46 306-30 296-14 292V280C-40 268-38 222-6 222C26 222 28 268 2 280V292C22 296 34 306 34 350Z" />
          <g className="vmake__snip"><path d="M18 262l30-22M18 240l30 22" strokeWidth="5" stroke="#7c2a1c" {...round} /><circle cx="52" cy="238" r="6" fill="none" stroke="#7c2a1c" strokeWidth="4" /><circle cx="52" cy="264" r="6" fill="none" stroke="#7c2a1c" strokeWidth="4" /></g>
        </g>
        <path d="M-36 320L20 196H36L-22 324Z" fill="#fff" opacity=".22" />
        <g fill="#ffd98a">{bulbs.map(([x, y], i) => <circle key={i} className={`vmake__bulb${i % 2 ? ' is-odd' : ''}`} cx={x} cy={y} r="6.5" />)}</g>
        <path d="M-122 78Q-122 34-86 34H86Q122 34 122 78Z" fill="#e8302a" />
        {[-122, -73, -24, 25, 74].map((x) => <path key={x} d={`M${x} 76h24.5v6a12.25 10 0 0 1-24.5 0z`} fill="#ffe9d6" />)}
        {[-97.5, -48.5, .5, 49.5, 98].map((x) => <path key={x} d={`M${x} 76h24v6a12 10 0 0 1-24 0z`} fill="#e8302a" />)}
        <text x="0" y="65" textAnchor="middle" fill="#fff" fontSize="29" fontWeight="600" letterSpacing="-.8">Vero Salon</text>
      </g>
    </svg>
  );
}

export function MakeoverBooth() {
  return (
    <LiveScene className="fscene vmake">
      <Ground />
      {HOME.map((people, i) => <span key={i} className="fs-walker vmake__walker" style={{ '--i': i, '--p': partyWide(people) } as CSSProperties}><Walkers people={people} /></span>)}
      <div className="vmake__mid">
        {['scissors', 'comb', 'dryer', 'spray', 'brush'].map((id, i) => <span key={id} className="vmake__tool" style={{ '--k': i - 2 } as CSSProperties}><ToolArt id={id} /></span>)}
        <Booth />
      </div>
    </LiveScene>
  );
}
