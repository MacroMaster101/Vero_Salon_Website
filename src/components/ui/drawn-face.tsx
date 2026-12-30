// The site's own drawn people: hair shapes shared with the guests on the
// Reviews page (star-crowd.tsx), and a round portrait made from a seed.

export const HAIR = {
  LONG: 'M0 80C-64 78-76 130-70 180C-66 224-98 256-80 306C-64 326-38 304-34 270H34C38 304 64 326 80 306C98 256 66 224 70 180C76 130 64 78 0 80Z',
  BOB: 'M0 84C-60 82-68 126-66 176C-65 206-72 226-62 238C-46 250-34 240-32 222H32C34 240 46 250 62 238C72 226 65 206 66 176C68 126 60 82 0 84Z',
  BUN: 'M0 44C20 44 32 58 30 74C54 82 66 110 62 160C61 184 54 196 46 200H-46C-54 196-61 184-62 160C-66 110-54 82-30 74C-32 58-20 44 0 44Z',
  SIDE: 'M16 100C-2 134-34 138-46 170C-60 86-4 84 16 100ZM16 100C24 124 42 134 46 170C60 96 36 86 16 100Z',
  MIDDLE: 'M0 104C-10 128-36 134-45 166C-54 92-8 92 0 104ZM0 104C10 128 36 134 45 166C54 92 8 92 0 104Z',
  QUIFF: 'M-44 164L-46 134C-54 104-36 78 0 72C34 64 62 82 51 110C48 122 47 142 44 164L39 138C24 126-14 134-33 122C-40 136-41 148-44 164Z',
  CURLS: 'M-46 160C-62 154-62 134-50 128C-58 110-42 94-28 98C-22 80 0 78 8 90C22 78 42 88 42 102C58 106 60 124 50 132C60 142 58 156 46 160L40 136C22 126-22 126-40 136Z',
  FRINGE: 'M-46 164C-56 104-30 82 2 82C34 82 56 104 46 164L40 142L26 150L14 138L0 150L-14 138L-28 150L-40 142Z',
  CROP: 'M-45 158C-52 108-30 86 0 86C30 86 52 108 45 158L40 136C26 124-26 124-40 136Z',
  PONY: 'M0 82C-58 80-62 126-58 168H58C62 126 58 80 0 82ZM34 96L36 120C62 132 70 172 63 208C68 226 84 218 88 192C100 138 86 88 34 96Z',
  BRAIDS: 'M0 82C-58 80-62 126-58 170H58C62 126 58 80 0 82ZM-56 154C-74 170-74 198-62 212C-76 230-74 258-58 284C-46 262-46 234-54 214C-42 198-42 172-46 158ZM56 154L46 158C42 172 42 198 54 214C46 234 46 262 58 284C74 258 76 230 62 212C74 198 74 170 56 154Z',
  WAVY: 'M0 78C-66 74-84 122-72 150C-92 170-88 196-76 206C-92 228-82 254-58 254L-34 238H34L58 254C82 254 92 228 76 206C88 196 92 170 72 150C84 122 66 74 0 78Z',
  PARTED: 'M-45 162C-52 104-30 80 4 80C40 80 54 108 45 162L41 134C30 122 6 126-18 118C-26 126-38 132-41 142Z',
  SPIKES: 'M-44 160L-46 126L-38 98L-26 104L-20 80L-6 92L4 72L14 92L28 78L32 100L44 96L46 126L44 160L39 136C20 124-20 124-39 136Z',
  /* behind the face when someone wears the scarf */
  VEIL: 'M0 80C-32 80-60 98-58 282H58C60 98 32 80 0 80Z',
  SCARF: 'M-45 198C-60 98-32 80 0 80C32 80 60 98 45 198C44 124 28 110 0 110C-28 110-44 124-45 198ZM-45 190C-36 256 36 256 45 190L58 282H-58Z',
} as const;

const SKIN = [['#d6a07c', '#bd8663'], ['#cf9674', '#b9805f'], ['#c08562', '#a86f4d'], ['#b07750', '#94603f'], ['#a56e4b', '#8a583a']] as const;
const HAIRS = ['#3c2620', '#4b322b', '#5b382c', '#6a3a2c', '#2e2224'];
const SHIRTS = ['#c81e2b', '#e39a2d', '#2f7f79', '#5d7186', '#8f2733', '#f0dfd0'];
const BACKS = ['#f6c9bb', '#f7dca3', '#b9ddd3', '#c9d8f3', '#ddd0f2', '#f4c3d3'];

/** What the first letter of a seed draws: w = longer hair, m = short hair, often a beard, n = neither. */
type Look = { back?: string; front: string; beard?: 'full' | 'tash'; lip?: string };
const LOOKS: Record<'w' | 'm' | 'n', Look[]> = {
  w: [{ back: HAIR.LONG, front: HAIR.SIDE, lip: '#a3302f' }, { back: HAIR.BOB, front: HAIR.MIDDLE, lip: '#a3302f' }, { back: HAIR.BUN, front: HAIR.SIDE, lip: '#a3302f' }, { back: HAIR.LONG, front: HAIR.FRINGE, lip: '#a3302f' }],
  m: [{ front: HAIR.QUIFF, beard: 'full' }, { front: HAIR.CROP, beard: 'tash' }, { front: HAIR.CURLS, beard: 'full' }, { front: HAIR.QUIFF }],
  n: [{ front: HAIR.CROP }, { front: HAIR.CURLS }, { front: HAIR.FRINGE }],
};

/** Picks from lists, always in the same way for the same seed. */
function picker(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return <T,>(list: readonly T[]): T => { h = Math.imul(h ^ (h >>> 15), 2246822519); return list[((h ^ (h >>> 13)) >>> 0) % list.length]!; };
}

/** The same seed always draws the same person. */
export function DrawnFace({ seed }: { seed: string }) {
  const pick = picker(seed);
  const looks = LOOKS[seed[0] === 'w' || seed[0] === 'm' ? seed[0] : 'n'];
  const [skin, shade] = pick(SKIN), hair = pick(HAIRS), look = pick(looks);
  return (
    <svg viewBox="-98 62 196 196" width="100%" height="100%" aria-hidden="true">
      <path d="M-98 62H98V258H-98Z" fill={pick(BACKS)} />
      {look.back && <path d={look.back} fill={hair} />}
      <path d="M-96 360C-100 304-64 262-20 250Q0 264 20 250C64 262 100 304 96 360Z" fill={pick(SHIRTS)} />
      <path d="M-19 210H19V250Q0 266-19 250Z" fill={shade} />
      <circle cx="-43" cy="182" r="9" fill={shade} /><circle cx="43" cy="182" r="9" fill={shade} />
      <path d="M-43 150C-43 98 43 98 43 150L41 186C37 222 17 238 0 238C-17 238-37 222-41 186Z" fill={skin} />
      {look.beard === 'full' && <path d="M-42 176C-41 216-26 244 0 244C26 244 41 216 42 176C37 199 26 200 14 196Q0 191-14 196C-26 200-37 199-42 176Z" fill={hair} />}
      {look.beard === 'tash' && <path d="M0 194C-8 188-24 192-28 202C-18 204-6 204 0 200C6 204 18 204 28 202C24 192 8 188 0 194Z" fill={hair} />}
      <g fill="none" stroke="#2a1a17" strokeWidth="5" strokeLinecap="round"><path d="M-28 156Q-19 148-10 153M28 156Q19 148 10 153" /></g>
      <g fill="#2a1a17"><circle cx="-18" cy="173" r="5.5" /><circle cx="18" cy="173" r="5.5" /></g>
      <path d="M0 180Q5 190-2 192" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="4" strokeLinecap="round" />
      <path d="M-16 206Q0 211 16 206Q13 226 0 226Q-13 226-16 206Z" fill={look.lip ?? '#7a1f22'} /><path d="M-14 207Q0 211 14 207L12 213Q0 216-12 213Z" fill="#fff" />
      <path d={look.front} fill={hair} />
      {pick([0, 0, 0, 1]) === 1 && <g fill="none" stroke="#2a1a17" strokeWidth="4.5"><circle cx="-18" cy="173" r="14" /><circle cx="18" cy="173" r="14" /><path d="M-4 173h8" /></g>}
    </svg>
  );
}
