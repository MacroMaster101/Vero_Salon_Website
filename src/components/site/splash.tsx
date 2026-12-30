'use client';

// The splash. Strands of hair hang across the screen in front of a faint "VERO".
// Scissors cross from edge to edge: strands drop as they are cut and the word fills
// with ink behind the blades. CSS only, so it runs before any script has loaded.
// Styles: splash.css.
import { useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';
import { SplashTools } from '@/components/site/splash-tools';

/* In a 100 × 100 box stretched over the screen, cut at y = 50. Spread and bends come
   from the index, never from chance, so the server and the browser draw the same. */
const COUNT = 46;
const STRANDS = Array.from({ length: COUNT }, (_, i) => {
  const x = +(((i + 0.5 + ((i * 7) % 5 - 2) * 0.12) / COUNT) * 100).toFixed(2);
  const bend = +((((i * 5) % 7) - 3) * 0.32).toFixed(2);
  const end = 72 + ((i * 11) % 27);
  return {
    x,
    top: `M${x} -2C${(x + bend).toFixed(2)} 16 ${(x - bend).toFixed(2)} 34 ${x} 50`,
    tail: `M${x} 50C${(x + bend).toFixed(2)} 62 ${(x + bend * 1.6).toFixed(2)} ${end - 12} ${(x - bend).toFixed(2)} ${end}`,
  };
});

function SplashArt() {
  return (
    <>
        <div className="splash__word splash__word--ghost" aria-hidden="true"><b>VERO</b></div>
        <svg className="splash__hair" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          {STRANDS.map(({ x, top, tail }) => (
            <g key={x} style={{ '--x': x / 100 } as CSSProperties}>
              <path d={top} />
              <path className="splash__tail" d={tail} />
            </g>
          ))}
        </svg>
        <SplashTools />
        <div className="splash__ink" aria-hidden="true">
          <div className="splash__word splash__word--top"><b>VERO</b></div>
          <div className="splash__word splash__word--bottom"><b>VERO</b></div>
        </div>
        <div className="splash__track" aria-hidden="true">
          <svg className="splash__scissors" viewBox="0 0 64 40" fill="none">
            <g className="splash__blade splash__blade--up">
              <path d="M20 20h42Q45 12 27 14Z" fill="currentColor" />
              <path d="M28 17 15 28" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <circle cx="10" cy="31" r="6" stroke="currentColor" strokeWidth="3.5" />
            </g>
            <g className="splash__blade splash__blade--down">
              <path d="M20 20h42Q45 28 27 26Z" fill="currentColor" />
              <path d="M28 23 15 12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <circle cx="10" cy="9" r="6" stroke="currentColor" strokeWidth="3.5" />
            </g>
          </svg>
        </div>
    </>
  );
}

/** Plays once when the home page is opened, or refreshed while at its top, then the
 *  screen opens along the cut. The script in layout.tsx turns it off for a refresh
 *  further down, for Back and for links to a section. It sits in the root layout, so
 *  it starts with the first bytes; moving between pages never replays it. */
export function SplashIntro() {
  const path = usePathname();
  const [playing, setPlaying] = useState(path === '/');
  if (!playing) return null;
  return (
    <div className="splash" aria-hidden="true" onAnimationEnd={(e) => { if (e.animationName === 'splash-gone') setPlaying(false); }}>
      <SplashArt />
    </div>
  );
}
