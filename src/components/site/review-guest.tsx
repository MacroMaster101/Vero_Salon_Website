'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n/locale-context';

const EVERY = 5200;
/** Chat from the chair. Never praise: made-up praise beside real reviews would read as fake reviews. */
const LINES = [
  'Just a trim today, please.',
  'Keep the length on top.',
  'A clean fade on the sides, please.',
  'Which style would suit me?',
  'Can my son go next?',
  'Same time next month?',
];

/**
 * A small salon scene under the scores: a stylist cuts a guest's hair while
 * the guest chats. Decoration, so it is hidden from screen readers.
 * Styles: reviews-page.css (.vtalk).
 */
export function ReviewGuest() {
  const tr = useT();
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => { if (!document.hidden) setAt((n) => (n + 1) % LINES.length); }, EVERY);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="vtalk" aria-hidden="true">
      <svg viewBox="0 0 300 196">
        <circle cx="214" cy="84" r="78" fill="#b93643" /><path d="M160 128A70 70 0 0 1 166 32" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="5" strokeLinecap="round" />
        {/* the counter */}
        <path d="M0 184H140V196H0Z" fill="#6d1723" />
        <path d="M22 158h20v26H22Z" fill="#f3e6da" /><path d="M28 148h8v10h-8Z" fill="#f5a524" /><path d="M25 147h16" stroke="#f5a524" strokeWidth="5" strokeLinecap="round" />
        <path d="M60 162V146M67 162V142M74 162V148" stroke="#f3e6da" strokeWidth="4" strokeLinecap="round" /><rect x="54" y="160" width="26" height="24" rx="5" fill="#9fc3c4" />
        <path d="M93 164h22v20H93Z" fill="#f5a524" /><path d="M93 171h22" stroke="#f3e6da" strokeWidth="4" />
        {/* the stylist */}
        <path d="M244 96h18v28h-18Z" fill="#94603f" /><path d="M212 200C210 146 222 128 244 122Q253 130 262 122C284 128 296 146 294 200Z" fill="#241c1e" />
        <path d="M236 126V200M270 126V200" stroke="#f3e6da" strokeWidth="5" /><path d="M228 152H278V200H228Z" fill="#f3e6da" />
        <g transform="translate(253 -15) scale(.5)"><g className="vtalk__nod">
          <circle cx="-43" cy="182" r="9" fill="#94603f" /><circle cx="43" cy="182" r="9" fill="#94603f" />
          <path d="M-43 150C-43 98 43 98 43 150L41 186C37 222 17 238 0 238C-17 238-37 222-41 186Z" fill="#b07750" />
          <path d="M-42 176C-41 216-26 244 0 244C26 244 41 216 42 176C37 199 26 200 14 196Q0 191-14 196C-26 200-37 199-42 176Z" fill="#33211c" />
          <path d="M-30 156Q-20 149-11 155M28 156Q19 149 9 155" fill="none" stroke="#2a1a17" strokeWidth="5" strokeLinecap="round" /><g className="vtalk__eyes" fill="#2a1a17"><circle cx="-23" cy="174" r="5" /><circle cx="13" cy="174" r="5" /></g>
          <path d="M-5 180Q-10 190-3 192" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" /><path d="M-15 207Q-2 218 12 207" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
          <path d="M-44 164L-46 134C-54 104-36 78 0 72C34 64 62 82 51 110C48 122 47 142 44 164L39 138C24 126-14 134-33 122C-40 136-41 148-44 164Z" fill="#33211c" />
        </g></g>
        {/* the guest in the cape */}
        <path d="M176 142h18v26h-18Z" fill="#b9805f" /><path d="M132 200C136 172 156 162 185 160C214 162 234 172 238 200Z" fill="#f3e6da" /><path d="M174 160Q185 168 196 160" fill="none" stroke="#e39a2d" strokeWidth="6" strokeLinecap="round" /><path d="M160 172L156 200M210 172L214 200" stroke="#ddc9b8" strokeWidth="3" strokeLinecap="round" />
        <g transform="translate(185 33) scale(.5)">
          <circle cx="-43" cy="182" r="9" fill="#b9805f" /><circle cx="43" cy="182" r="9" fill="#b9805f" />
          <path d="M-43 150C-43 98 43 98 43 150L41 186C37 222 17 238 0 238C-17 238-37 222-41 186Z" fill="#d6a07c" />
          <path d="M-28 158Q-19 150-10 155M28 158Q19 150 10 155M-26 173Q-18 182-10 173M10 173Q18 182 26 173" fill="none" stroke="#2a1a17" strokeWidth="5" strokeLinecap="round" />
          <path d="M0 180Q5 190-2 192" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="4" strokeLinecap="round" /><path d="M-31 196h8M23 196h8" stroke="#e0665a" strokeOpacity=".5" strokeWidth="11" strokeLinecap="round" />
          <g key={at} className="vtalk__mouth"><path d="M-16 204Q0 210 16 204Q13 227 0 227Q-13 227-16 204Z" fill="#7a1f22" /><path d="M-14 205Q0 211 14 205L12 212Q0 216-12 212Z" fill="#fff" /></g>
          <path d="M-46 160C-62 154-62 134-50 128C-58 110-42 94-28 98C-22 80 0 78 8 90C22 78 42 88 42 102C58 106 60 124 50 132C60 142 58 156 46 160L40 136C22 126-22 126-40 136Z" fill="#5a3427" />
        </g>
        <g fill="#5a3427"><path className="vtalk__bit" d="M214 92l7 3-2 4-7-3Z" /><path className="vtalk__bit" d="M209 88l6-3 2 4-6 3Z" /><path className="vtalk__bit" d="M218 90l3 6-4 2-3-6Z" /></g>
        {/* the cutting arm */}
        <g className="vtalk__arm">
          <path d="M229 140L238 112L228 88" fill="none" stroke="#b07750" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /><path d="M228 142L236 120" stroke="#241c1e" strokeWidth="18" strokeLinecap="round" />
          <g transform="translate(224 84) rotate(-62)" stroke="#eef1f3" strokeWidth="3.5" strokeLinecap="round" fill="none"><g className="vtalk__blade"><path d="M0 0L2-22" /><circle cx="-4" cy="7" r="4" stroke="#f5a524" /></g><g className="vtalk__blade"><path d="M0 0L-2-22" /><circle cx="4" cy="7" r="4" stroke="#f5a524" /></g></g>
          <circle cx="228" cy="88" r="6.5" fill="#b07750" />
        </g>
      </svg>
      <p className="vtalk__says" key={`says-${at}`}>{tr(LINES[at]!)}</p>
    </div>
  );
}
