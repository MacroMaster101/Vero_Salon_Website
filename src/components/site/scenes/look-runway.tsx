import type { CSSProperties, ReactNode } from 'react';
import { ToolArt } from '@/components/site/splash-tools';
import { CREW, DANCERS, FILMED, MIRRORED, MODELS, SELFIE } from './cast';
import { Arm, At, Body, Figure, Group, GuestBack, GuestHead, Leg, partyWide, round, Seated, Standing, type Party } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground } from './set-pieces';

/**
 * Lookbook: everybody makes pictures of their new look. A friend films a haircut, a family
 * takes a selfie, new looks stand up out of the salon's big open book, someone photographs
 * themselves in the mirror and two friends dance for a video. On a phone the three
 * parts slide past. Decoration only. Styles and timing: footer-scenes.css (.vrun).
 */
const Shades = () => <g transform="translate(7 0)"><path d="M-34 164H-3Q-3 188-18 188T-34 164ZM3 164H34Q34 188 18 188T3 164Z" fill="#241c20" /><path d="M-40 165H40" stroke="#241c20" strokeWidth="6" {...round} /><path d="M-26 170l6 8M11 170l6 8" stroke="#fff" strokeOpacity=".6" strokeWidth="3" {...round} /></g>;
/** The open book; its right page turns over before each new look. */
const Book = () => (
  <svg viewBox="0 0 300 84" className="vrun__book">
    <path d="M20 14L0 60V70Q0 80 10 80H290Q300 80 300 70V60L280 14Z" fill="#8f0c0c" /><path d="M0 60H300V70Q300 80 290 80H10Q0 80 0 70Z" fill="#c8181d" />
    <text x="150" y="75.500" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="600" letterSpacing="-.2">Vero Salon lookbook</text>
    <path d="M150 26C120 10 60 12 28 18L8 60C52 50 118 50 150 62Z" fill="#fff8ef" /><path d="M150 26C180 10 240 12 272 18L292 60C248 50 182 50 150 62Z" fill="#fff" />
    <path d="M46 26L36 44L68 41L76 23Z" fill="#b9ddd3" /><path d="M90 24Q112 22 132 28M86 33Q110 31 132 37M82 42Q108 40 132 47" stroke="#d9c9ba" strokeWidth="3.500" {...round} />
    <path d="M254 26L264 44L232 41L224 23Z" fill="#f6c9bb" /><path d="M210 24Q188 22 168 28M214 33Q190 31 168 37M218 42Q192 40 168 47" stroke="#d9c9ba" strokeWidth="3.500" {...round} />
    <path className="vrun__page" d="M150 26C180 6 240 6 272 14L292 58C248 44 182 46 150 62Z" fill="#fff1e0" stroke="#d9c9ba" strokeWidth="1.500" />
  </svg>
);
const posed = (people: Party): Party => people.map((p, i) => ({ ...p, near: p.near ?? (p.far === 'hold' ? 'wave' : i ? 'swing' : 'hip'), far: p.far ?? (i === people.length - 1 ? 'wave' : 'swing') }));
const shaded = (p: Party[number]) => <Standing {...p}><Shades /></Standing>;
const STAR = 'M0-46L9-13L38-26L17 0L46 9L13 14L20 44L0 20L-20 44L-13 14L-46 9L-17 0L-38-26L-9-13Z';
const Flash = ({ x, y, size = 1, late }: { x: number; y: number; size?: number; late?: boolean }) => <g transform={`translate(${x} ${y}) scale(${size})`}><path className={`vrun__flash${late ? ' is-late' : ''}`} d={STAR} fill="#ffe08a" /></g>;
/** A phone, seen from behind or, with `screen`, from the front. */
const Phone = ({ x, y, turn = 0, screen }: { x: number; y: number; turn?: number; screen?: string }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-19" y="-34" width="38" height="68" rx="8" fill="#24222a" stroke="#8b8580" strokeWidth="3" />{screen ? <rect x="-14" y="-28" width="28" height="56" rx="4" fill={screen} /> : <><circle cx="-8" cy="-22" r="5" fill="#8fc4d3" /><circle cx="-8" cy="-9" r="5" fill="#8fc4d3" /></>}</g>;
const HEART = 'M0 26C-34 4-30-24-13-24C-5-24 0-18 0-13C0-18 5-24 13-24C30-24 34 4 0 26Z', NOTE = 'M-14 22a10 8 0 1 0 8 8V-14L20-22V12a10 8 0 1 0 8 8V-40L-6-28V22Z';
/** Hearts and notes that go up from a video. */
const Likes = ({ x, y, notes }: { x: number; y: number; notes?: boolean }) => <g transform={`translate(${x} ${y})`}>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${[-18, 22, -4, 34][i]} 0) scale(${[.8, .6, .9, .7][i]})`}><path className="vrun__like" style={{ animationDelay: `${i * -.75}s` }} d={notes && i % 2 ? NOTE : HEART} fill={notes && i % 2 ? '#8f5fb0' : '#e8302a'} /></g>)}</g>;
const Part = ({ w, children }: { w: number; children: ReactNode }) => <svg viewBox={`0 0 ${w} 600`} className="vrun__part" style={{ '--u': w } as CSSProperties}><g transform="translate(0 50)">{children}</g></svg>;

const Filmed = () => (
  <Part w={690}>
    <At x={390}><Seated w={FILMED.guest} /></At>
    <At x={572}><Standing w={FILMED.by} near="work" /></At>
    <g className="vhouse__snip"><g transform="translate(482 236) rotate(-90)"><svg x="-36" y="-36" width="72" height="72" className="vhouse__tool"><ToolArt id="scissors" /></svg></g></g>
    <g fill={FILMED.guest.hair}>{[338, 372, 430, 456].map((x, i) => <path key={x} className="vhouse__bit" style={{ animationDelay: `${i * -.55}s` }} d={`M${x} 262q8-10 14 0q-6 8-14 0Z`} />)}</g>
    <At x={110}><Standing w={FILMED.friend} far="work" /></At><Phone x={236} y={262} turn={6} />
    <g transform="translate(184 150)"><rect width="106" height="44" rx="22" fill="#24222a" /><circle className="vrun__rec" cx="24" cy="22" r="9" fill="#ff3b30" /><text x="66" y="30" textAnchor="middle" fill="#fff" fontSize="24" fontWeight="700">REC</text></g>
    <Likes x={236} y={130} />
  </Part>
);
const [dad, mum, son] = SELFIE;
const Selfie = () => (
  <Part w={430}>
    <At x={306}><Standing w={mum} far="wave"><Shades /></Standing></At><At x={186}><Standing w={dad} near="wave"><Shades /></Standing></At>
    <At x={252} size={son.size}><Standing w={son} near="hip" far="wave"><Shades /></Standing></At>
    <path d="M98 206L64 96" stroke="#24222a" strokeWidth="8" {...round} /><Phone x={62} y={70} turn={-14} /><Flash x={74} y={36} size={.8} />
  </Part>
);
const m = MIRRORED;
/** From behind: the hair covers the face. */
const Behind = () => <g className="fs-bob"><Leg w={m} far /><Leg w={m} /><Body w={m} /><path d="M-17 205H17V285H-17Z" fill={m.shade} /><path d={m.back} fill={m.hair} /><path d="M-46 150C-46 76 46 76 46 150V240Q0 262-46 240Z" fill={m.hair} /><Arm w={m} far pose="hip" /><Arm w={m} pose="wave" /></g>;
const Mirrored = () => (
  <Part w={400}>
    <path d="M176 545L160 560M352 545L368 560" stroke="#6d4427" strokeWidth="14" {...round} /><rect x="156" y="20" width="216" height="530" rx="108" fill="#8a5a34" /><rect x="172" y="36" width="184" height="498" rx="92" fill="var(--glass-a)" />
    <g transform="translate(270 34) scale(.9)"><Standing w={m} near="wave" far="hip"><Shades /></Standing><Phone x={-92} y={196} /><Flash x={-88} y={168} size={.9} late /></g>
    <path d="M196 420L330 96" stroke="#fff" strokeOpacity=".28" strokeWidth="22" {...round} />
    <At x={104}><Behind /></At><Phone x={12} y={196} screen="#f6c9bb" />
  </Part>
);
const Dance = () => (
  <Part w={610}>
    <path d="M86 250V500M86 470L40 548M86 470L132 548" stroke="#4d4542" strokeWidth="10" {...round} /><circle className="vrun__ring" cx="86" cy="190" r="60" fill="none" stroke="#ffe08a" strokeWidth="18" /><Phone x={86} y={190} screen="#cfe0ef" />
    {DANCERS.map((w, i) => (
      <At key={i} x={[288, 470][i]!} size={w.size}>
        <g className={`vrun__beat${i ? ' is-other' : ''}`}><g className="vrun__sway is-left"><Standing w={w} near="wave" far="hip"><Shades /></Standing></g></g>
        <g className={`vrun__beat${i ? '' : ' is-other'}`}><g className="vrun__sway"><Standing w={w} near="hip" far="wave"><Shades /></Standing></g></g>
      </At>
    ))}
    <Likes x={92} y={96} notes />
  </Part>
);

function Photo({ people, back }: { people: Party; back: string }) {
  return (
    <svg viewBox="0 0 100 116"><rect width="100" height="116" rx="7" fill="#fff" /><rect x="8" y="8" width="84" height="80" rx="3" fill={back} />
      <svg x="8" y="8" width="84" height="80" viewBox={people.length > 1 ? '-104 50 294 280' : '-94 62 188 179'}>
        {people.map(({ w, at }, i) => <g key={i} transform={`translate(${at} ${Math.round(300 * (1 - w.size))}) scale(${w.size})`}><GuestBack g={w} /><path d="M-96 360C-100 304-64 262-20 250Q0 264 20 250C64 262 100 304 96 360Z" fill={w.shirt} /><path d="M-19 210H19V250Q0 266-19 250Z" fill={w.shade} /><GuestHead g={w} /></g>)}
      </svg>
      <path d="M50 109C41 103 42 96 46.500 96C48.500 96 50 97.500 50 99C50 97.500 51.500 96 53.500 96C58 96 59 103 50 109Z" fill="#e8302a" />
    </svg>
  );
}

export function LookRunway() {
  return (
    <LiveScene className="fscene vrun">
      <Ground />
      <div className="vrun__reel">
        <div className="vrun__panel"><Filmed /><Selfie /></div>
        <div className="vrun__panel is-stage"><div className="vrun__stage">
          <Book />
          {CREW.map((w, i) => (
            <span key={i} className={`vrun__crew${i ? ' is-right' : ''}`}><Figure w={w} near="hip">
              {/* the camera, held up to one eye */}
              <path d="M44 300L70 262L48 206" stroke={w.skin} strokeWidth="20" {...round} />
              <rect x="4" y="152" width="58" height="42" rx="9" fill="#3a363f" /><path d="M20 152l5-10h16l5 10z" fill="#3a363f" /><path d="M62 160h16v26H62z" fill="#8b8580" /><circle cx="16" cy="163" r="4" fill="#e8302a" />
              <Flash x={96} y={146} late={!!i} />
            </Figure></span>
          ))}
          {MODELS.map((people, i) => <span key={i} className="vrun__look" style={{ '--i': i, '--p': partyWide(people) } as CSSProperties}><Group people={posed(people)} draw={shaded} /></span>)}
          {MODELS.map((people, i) => <span key={i} className="vrun__photo" style={{ '--i': i } as CSSProperties}><Photo people={people} back={['#f7dca3', '#b9ddd3', '#f6c9bb'][i]!} /></span>)}
        </div></div>
        <div className="vrun__panel"><Mirrored /><Dance /></div>
      </div>
    </LiveScene>
  );
}
