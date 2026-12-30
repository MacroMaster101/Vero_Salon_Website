import type { CSSProperties, ReactNode } from 'react';

/* Salon tools floating around the splash's word, drawn to match its scissors: page-
   coloured bodies with an ink outline, one red part each (.is-red). Places are the
   middle of each tool, in % of the screen: [x, y] on wide screens, then on phones. */
type Tool = { id: string; at: [number, number]; phone: [number, number]; turn: number; art: ReactNode };

const TOP: Tool[] = [
  { id: 'comb', at: [12, 24], phone: [21, 13], turn: -18, art: <><rect x="4" y="16" width="56" height="13" rx="5" /><path d="M9 29v17M15 29v17M21 29v17M27 29v17M33 29v17M39 29v17M45 29v17M51 29v17M56 29v14" /></> },
  { id: 'spray', at: [31, 15], phone: [77, 12], turn: 10, art: <><path d="M22 31h18q8 2 8 11v14q0 5-5 5H19q-5 0-5-5V42q0-9 8-11Z" /><path className="is-red" d="M14 45h34v11q0 5-5 5H19q-5 0-5-5Z" /><path d="M25 23h12v8H25zM19 9h21q7 2 7 8v6H19zM19 12h-7v6h7M23 23q0 8-8 9" /></> },
  { id: 'dryer', at: [69, 16], phone: [24, 31], turn: -8, art: <><path d="M31 38l4 20q.5 3 3.5 3h5q3.5 0 3-3.5L43 37" /><path d="M12 13h28a13.5 13.5 0 0 1 0 27H12z" /><path className="is-red" d="M5 16h7v21H5z" /><circle cx="40" cy="26.5" r="6" /><path d="M19 22h8M19 27h8M19 32h8" /></> },
  { id: 'cologne', at: [88, 25], phone: [78, 32], turn: 12, art: <><rect x="12" y="27" width="40" height="34" rx="7" /><path d="M26 20h12v7H26z" /><rect className="is-red" x="22" y="5" width="20" height="15" rx="4" /><rect x="21" y="38" width="22" height="12" rx="2" /></> },
];
const BOTTOM: Tool[] = [
  { id: 'clippers', at: [11, 77], phone: [22, 69], turn: 14, art: <><path d="M20 18h24l-2 37q-.5 6-6 6h-8q-5.5 0-6-6Z" /><path className="is-red" d="M18 10h28v8H18z" /><path d="M21 10V4M26.5 10V4M32 10V4M37.5 10V4M43 10V4" /><rect x="28" y="27" width="8" height="13" rx="4" /></> },
  { id: 'brush', at: [31, 86], phone: [77, 68], turn: -22, art: <><rect className="is-red" x="27" y="38" width="10" height="24" rx="5" /><rect x="17" y="3" width="30" height="37" rx="14" /><path d="M26 13h.01M32 11h.01M38 13h.01M25 20h.01M32 19h.01M39 20h.01M26 27h.01M32 27h.01M38 27h.01M32 34h.01" /></> },
  { id: 'mirror', at: [69, 85], phone: [23, 87], turn: 16, art: <><rect className="is-red" x="27" y="38" width="10" height="24" rx="5" /><circle cx="32" cy="22" r="19" /><circle cx="32" cy="22" r="13" /><path d="M26 23l7-7M31 27l6-6" /></> },
  { id: 'wax', at: [89, 76], phone: [77, 87], turn: -10, art: <><path d="M9 29h46v20q0 9-9 9H18q-9 0-9-9Z" /><rect className="is-red" x="6" y="15" width="52" height="14" rx="4" /><path d="M20 43h24" /></> },
];

/** Only on the stylists' cards, not in the splash. */
const MORE: Pick<Tool, 'id' | 'art'>[] = [
  { id: 'scissors', art: <><path d="M20 6q7 5 9 13l10 23-6 3L21 22Q17 13 20 6Z" /><path d="M44 6q-7 5-9 13L25 42l6 3 12-23q4-9 1-16Z" /><circle className="is-red" cx="20" cy="51" r="8" /><circle className="is-red" cx="44" cy="51" r="8" /><circle cx="20" cy="51" r="3" /><circle cx="44" cy="51" r="3" /></> },
  { id: 'razor', art: <><path d="M28 20h8l3 37q0 4-4 4h-6q-4 0-4-4Z" /><rect className="is-red" x="11" y="5" width="42" height="15" rx="5" /><path d="M17 12.5h30M29 34h6M29 40h6" /></> },
  { id: 'lipstick', art: <><path className="is-red" d="M25 31V14l14-9v26Z" /><rect x="22" y="28" width="20" height="10" rx="2" /><rect x="18" y="37" width="28" height="23" rx="4" /></> },
  { id: 'polish', art: <><rect className="is-red" x="24" y="3" width="16" height="25" rx="4" /><path d="M26 28h12v5q14 3 14 14v6q0 8-8 8H20q-8 0-8-8v-6q0-11 14-14Z" /><path d="M20 47q0-6 6-7" /></> },
  { id: 'flower', art: <><circle cx="32" cy="15" r="11" /><circle cx="48" cy="27" r="11" /><circle cx="42" cy="46" r="11" /><circle cx="22" cy="46" r="11" /><circle cx="16" cy="27" r="11" /><circle className="is-red" cx="32" cy="32" r="9" /></> },
];

/** One of the tools on its own. */
export function ToolArt({ id }: { id: string }) {
  return <svg viewBox="0 0 64 64">{[...TOP, ...BOTTOM, ...MORE].find((tool) => tool.id === id)?.art}</svg>;
}

function Group({ side, tools }: { side: 'top' | 'bottom'; tools: Tool[] }) {
  return (
    <div className={`splash__tools splash__tools--${side}`} aria-hidden="true">
      {tools.map(({ id, at, phone, turn, art }, i) => (
        <span key={id} style={{ '--at-x': `${at[0]}%`, '--at-y': `${at[1]}%`, '--phone-x': `${phone[0]}%`, '--phone-y': `${phone[1]}%`, '--turn': `${turn}deg`, '--i': i } as CSSProperties}>
          <svg viewBox="0 0 64 64">{art}</svg>
        </span>
      ))}
    </div>
  );
}

export function SplashTools() {
  return <><Group side="top" tools={TOP} /><Group side="bottom" tools={BOTTOM} /></>;
}
