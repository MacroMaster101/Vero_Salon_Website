import type { ReactNode } from 'react';
import { ToolArt } from '@/components/site/splash-tools';
import { ROOMS } from './cast';
import { At, round, Seated, Standing, type FullGuest } from './drawn-guest';
import { LiveScene } from './live-scene';
import { Ground } from './set-pieces';

/**
 * Services: a row of salon chairs along the footer. A different service is going on at each, with whoever came along waiting beside it; on a phone the chairs slide past.
 * Decoration only. Styles and timing: footer-scenes.css (.vhouse).
 */
const Tool = ({ id, x, y, turn = 0 }: { id: string; x: number; y: number; turn?: number }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><svg x="-36" y="-36" width="72" height="72" className="vhouse__tool"><ToolArt id={id} /></svg></g>;
const Mirror = ({ x }: { x: number }) => <><path d={`M${x - 74} 330V545M${x + 74} 330V545`} stroke="#6d4427" strokeWidth="12" /><rect x={x - 92} y="104" width="184" height="262" rx="92" fill="#8a5a34" /><rect x={x - 78} y="118" width="156" height="234" rx="78" fill="var(--glass-a)" /><path d={`M${x - 40} 300L${x + 24} 150M${x - 6} 316L${x + 48} 190`} stroke="#fff" strokeOpacity=".5" strokeWidth="12" {...round} /></>;
const Trolley = ({ x }: { x: number }) => <><path d={`M${x + 20} 348v-40M${x + 104} 348v-34`} stroke="#c8181d" strokeWidth="22" {...round} /><path d={`M${x + 50} 348v-24M${x + 78} 348v-48`} stroke="#5d7186" strokeWidth="18" {...round} /><path d={`M${x} 360H${x + 124}V384H${x}ZM${x} 446H${x + 124}V470H${x}Z`} fill="#8a5a34" /><path d={`M${x + 8} 384V524M${x + 116} 384V524`} stroke="#6d4427" strokeWidth="10" /><circle cx={x + 10} cy="534" r="11" fill="#24222a" /><circle cx={x + 114} cy="534" r="11" fill="#24222a" /><path d={`M${x + 34} 440v-20M${x + 88} 440v-26`} stroke="#e39a2d" strokeWidth="24" {...round} /></>;

function Place({ by, friend, tool, back, children, front }: { by: FullGuest; friend: FullGuest; tool?: ReactNode; back?: ReactNode; children: ReactNode; front?: ReactNode }) {
  return (
    <svg viewBox="0 0 850 552">
      {back}
      <At x={150} size={friend.size}><Standing w={friend} far="swing" /></At>
      <At x={590}><Standing w={by} near="work" /></At>
      <At x={410}>{children}</At>
      {tool}{front}
    </svg>
  );
}

const Foam = () => <><path d="M-54 150C-74 120-54 88-28 92C-18 66 20 66 28 90C58 86 74 122 52 150C42 128 24 122 0 122S-42 128-54 150Z" fill="#fff" /><path d="M-38 112q8-10 18-4M4 92q12-4 18 8M30 118q10-4 14 6" stroke="#cfe3e8" strokeWidth="5" {...round} /></>;
const Towel = () => <><path d="M-50 146C-60 96-30 70 0 70S60 96 50 146Q0 112-50 146Z" fill="#fff" /><path d="M-30 96Q6 74 34 118M-44 128Q-10 96 20 100" stroke="#dcd0c6" strokeWidth="6" {...round} /><path d="M-41 150Q0 122 41 150L39 188C36 220 17 236 0 236S-36 220-39 188Z" fill="#a9d3b4" /><circle cx="-18" cy="170" r="12" fill="#5fa56b" /><circle cx="18" cy="170" r="12" fill="#5fa56b" /><circle cx="-18" cy="170" r="7" fill="#d8efd2" /><circle cx="18" cy="170" r="7" fill="#d8efd2" /><path d="M-13 206Q0 218 13 206" stroke="#a3302f" strokeWidth="6" {...round} /></>;

export function ServiceRooms() {
  const { cut, wash, dry, facial, nails } = ROOMS;
  return (
    <LiveScene className="fscene vhouse">
      <Ground />
      <div className="vhouse__in"><div className="vhouse__row">
        <Place {...cut} back={<><Mirror x={410} /><Trolley x={690} /></>} tool={<g className="vhouse__snip"><Tool id="scissors" x={500} y={236} turn={-90} /></g>}>
          <At x={0} size={cut.guest.size}><Seated w={cut.guest} /></At>
          <g fill={cut.guest.hair}>{[-58, -20, 34, 66].map((x, i) => <path key={x} className="vhouse__bit" style={{ animationDelay: `${i * -.55}s` }} d={`M${x} 262q8-10 14 0q-6 8-14 0Z`} />)}</g>
        </Place>
        <Place {...wash} back={<Trolley x={690} />} front={<g className="vhouse__bubbles" fill="#cfeaf2" stroke="#8fc4d3" strokeWidth="4">{[[352, 210, 15], [392, 176, 21], [436, 204, 13], [470, 182, 17], [414, 220, 10]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} style={{ animationDelay: `${i * -.62}s` }} />)}</g>}>
          <Seated w={wash.guest} head={<Foam />} />
        </Place>
        <Place {...dry} back={<Mirror x={410} />} tool={<g className="vhouse__blow"><Tool id="dryer" x={506} y={250} /></g>}>
          <Seated w={dry.guest} head={<g className="vhouse__hair"><path d="M-30 100C-70 116-82 158-86 196C-89 224-104 238-126 232C-118 254-92 258-76 242C-58 224-62 196-56 174C-52 156-46 142-36 132Z" fill={dry.guest.hair} /><path d="M-38 140C-62 160-66 198-67 224C-68 248-84 262-102 258C-92 274-68 272-56 252C-45 232-48 192-42 168Z" fill={dry.guest.hair} /><path d="M-62 150C-72 172-70 204-80 226" stroke="#fff" strokeOpacity=".22" strokeWidth="6" {...round} /></g>} />
          <path className="vhouse__air" d="M74 216H52M70 238H44M74 260H54" stroke="#8fc4d3" strokeWidth="6" {...round} />
        </Place>
        <Place {...facial} back={<Trolley x={690} />} tool={<Tool id="brush" x={500} y={250} turn={-60} />} front={<g className="vhouse__steam" stroke="#a9c4cc" strokeWidth="9" {...round}><path d="M350 120q-16-20 0-38t0-38" /><path d="M464 126q16-20 0-38t0-38" /></g>}>
          <Seated w={facial.guest} head={<Towel />} />
        </Place>
        <Place {...nails} front={<>
          <path d="M300 420H640V446H300Z" fill="#c8181d" /><path d="M322 446V545M618 446V545" stroke="#8a5a34" strokeWidth="16" /><path d="M446 414Q470 392 496 414" stroke={nails.guest.skin} strokeWidth="18" {...round} />
          <g className="vhouse__snip"><Tool id="polish" x={508} y={376} turn={-24} /></g><Tool id="polish" x={590} y={388} /><Tool id="cologne" x={340} y={388} />
        </>}>
          <At x={-10}><Seated w={nails.guest} cape={false} /></At>
        </Place>
      </div></div>
    </LiveScene>
  );
}
