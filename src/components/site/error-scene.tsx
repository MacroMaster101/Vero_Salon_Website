'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- a full page load gets out of errors that a router link can't */

import { useEffect, useState } from 'react';
import { Shop } from '@/components/booking/salon-street';
import { FIXERS } from './scenes/cast';
import { Standing } from './scenes/drawn-guest';
import { setLocale } from '@/app/locale-action';
import { keepLocale } from '@/lib/i18n/locale-context';
import { t } from '@/lib/i18n/translations';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/support';

const WORDS = { page: 'This page stopped working. Please try again. If it keeps happening, email us.', site: 'The website stopped working. Please try again. If it keeps happening, email us.' };
const VIEW = '112 22 694 298'; // the salon's drawing and everything laid over it

/** Its own top bar, for when the site's header isn't there: logo, language and theme.
 *  No menu, since its pages are most likely broken as well. */
function Bar({ locale, pick }: { locale: string; pick: (l: string) => void }) {
  const flip = () => {
    const root = document.documentElement, next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('vero-theme', next); } catch { /* storage is blocked */ }
  };
  return (
    <header className="oops__bar">
      <a className="oops__brand" href="/" aria-label={t('Vero Salon home', locale)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="" width="38" height="38" /><b>Vero Salon</b>
      </a>
      <div className="oops__tools">
        <div className="oops__lang" role="group" aria-label={t('Choose language', locale)}>
          {[['en', 'EN'], ['si', 'සිංහල']].map(([code, name]) => <button key={code} type="button" lang={code} aria-pressed={locale === code} onClick={() => pick(code!)}>{name}</button>)}
        </div>
        <button type="button" className="oops__theme" onClick={flip} aria-label={t('Toggle light and dark theme', locale)}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g className="oops__sun"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" /></g><path className="oops__moon" d="M21 12.800A9 9 0 1111.200 3a7 7 0 009.800 9.800z" /></svg>
        </button>
      </div>
    </header>
  );
}

/** One full-screen scene for the error screens: the salon's lights go out. One of the
 *  team mends the sign, one walks along it with a torch whose light brings out the
 *  letters, one fetches a bulb; pointing at "Try again" brings the lights back. It carries its own styles and plain links, because it also has to work
 *  when the layout, the site's CSS or the router is what broke (global-error.tsx). */
export function ErrorScene({ broken, locale: chosen, bar = true, retry }: {
  broken: keyof typeof WORDS; locale: string; /** off inside the public site, which has its header */ bar?: boolean; retry: () => void;
}) {
  const [on, setOn] = useState(true); // lit for a moment, so you see it go dark
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<string>();
  const locale = picked ?? chosen;
  useEffect(() => { const out = setTimeout(() => setOn(false), 1100); return () => clearTimeout(out); }, []);
  const lights = { onPointerEnter: () => setOn(true), onPointerLeave: () => setOn(false), onFocus: () => setOn(true), onBlur: () => setOn(false) };
  const tryAgain = () => {
    if (busy) return;
    setBusy(true); setOn(true);
    setTimeout(() => { setBusy(false); setOn(false); retry(); }, 650); // time for the lights to come on
  };
  // the words change at once; saving the choice needs the server, which may be what is broken
  const pick = (l: string) => { setPicked(l); keepLocale(l); setLocale(l).catch(() => {}); };
  const live = on || busy;
  const Room = bar ? 'main' : 'div';

  return (
    <Room className={`oops${live ? ' is-on' : ''}${bar ? '' : ' oops--in'}`} lang={locale}>
      <style>{CSS}</style>
      {bar && <Bar locale={locale} pick={pick} />}

      <div className="oops__copy" role="alert">
        <h1>{t('Oops! The lights went out.', locale)}</h1><p>{t(WORDS[broken], locale)}</p>
      </div>
      <div className="oops__go">
        <button type="button" onClick={tryAgain} aria-busy={busy} {...lights}>{t('Try again', locale)}</button>
        <a href="/">{t('Back to home', locale)}</a>
      </div>
      <a className="oops__mail" href={SUPPORT_MAILTO}>{SUPPORT_EMAIL}</a>

      <div className="oops__street" aria-hidden="true">
        {/* the salon is 320 wide and stands on y 318, 1.7 times its own size */}
        <svg viewBox={VIEW} fill="none">
          <defs>
            <radialGradient id="oops-glow"><stop stopColor="#ffd98a" stopOpacity=".75" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse className="oops__glow" cx="553" cy="210" rx="215" ry="130" fill="url(#oops-glow)" />
          <svg x="190" y="32" width="544" height="289" viewBox="0 0 320 170"><Shop id="oops" /></svg>
          <text className="oops__sign" x="468.800" y="92.400" textAnchor="middle">Ve<tspan>r</tspan>o Salon</text>

          <path d="M722 318L736 186H768L782 318M734 208H770M731 236H773M728 264H776M725 292H779" stroke="#b98a45" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <g className="oops__still" transform="translate(752 28) scale(.33)">
            <Standing w={FIXERS.ladder} near="wave" far="drum" calm={!live} />
            {/* the screwdriver, in the hand that turns it */}
            <g transform="translate(-44 296)"><g className="fs-wave"><path d="M-52 -92L-96 -104" stroke="#8b8580" strokeWidth="11" strokeLinecap="round" /><path d="M-22 -84L-56 -93" stroke="#e8302a" strokeWidth="24" strokeLinecap="round" /></g></g>
          </g>
          <g className="oops__spark" stroke="#ffc53d" strokeWidth="3.500" strokeLinecap="round"><path d="M698 70l-5-9M692 79l-10-2M696 90l-7 7" /></g>
        </svg>
        {/* the part of the sign the torch is on: a soft window that slides over a lit sign that stays */}
        <div className="oops__found"><svg viewBox={VIEW}><rect x="237" y="61" width="463" height="43" rx="12" fill="#ffdf9e" opacity=".3" /><text x="468.800" y="92.400" textAnchor="middle">Vero Salon</text></svg></div>
        <svg className="oops__walk oops__fetch" viewBox={VIEW} fill="none"><g transform="translate(459 141) scale(-.33 .33)">
          <Standing w={FIXERS.bulb} far="reach" calm={!live}>
            <g transform="translate(92 268)"><circle className="oops__bulb" cy="-34" r="36" /><path d="M-11 0H11V18H-11Z" fill="#8b8580" /><path d="M0 0V-16M-13 -38L0 -16L13 -38" stroke="#b9822a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
          </Standing>
        </g></svg>
        <svg className="oops__walk oops__search" viewBox={VIEW} fill="none">
          <defs><linearGradient id="oops-beam" x1="0" y1="-50" x2="0" y2="-360" gradientUnits="userSpaceOnUse"><stop stopColor="#ffe7a3" stopOpacity=".6" /><stop offset="1" stopColor="#ffe7a3" stopOpacity="0" /></linearGradient></defs>
          <g transform="translate(372 141) scale(.33)">
            <Standing w={FIXERS.torch} far="lift" calm={!live}>
              <g transform="translate(112 272) rotate(22)">
                <path className="oops__beam" d="M-19 -50H19L128 -360H-128Z" fill="url(#oops-beam)" />
                <path d="M-10 -28H10V30Q10 36 4 36H-4Q-10 36-10 30Z" fill="#2a2624" /><path d="M-10 -26L-20 -52H20L10 -26Z" fill="#e8302a" /><path d="M-20 -52H20" stroke="#ffe7a3" strokeWidth="6" strokeLinecap="round" />
                <path d="M-11 -4H9M-11 7H9" stroke={FIXERS.torch.skin} strokeWidth="12" strokeLinecap="round" />
              </g>
            </Standing>
          </g>
        </svg>
        <i />
      </div>
    </Room>
  );
}

const CSS = `
.oops { --o-bg:#fff; --o-sky:#ffe3dc; --o-fg:#000; --o-soft:#444; --o-line:#e0e0e0; --o-red:#ff3333; --o-floor:#b9aea2; --o-dash:rgb(255 255 255/.6);
  --wall:#c9bbae; --base:#ab9c8e; --sign:#1a1a1a; --frame:#2a2624; --warm:#3d3536; --glass:#4b4142;
  position:relative; isolation:isolate; overflow:clip; box-sizing:border-box; min-height:100svh; display:flex; flex-direction:column; align-items:center; gap:clamp(10px,2svh,20px);
  padding:calc(84px + env(safe-area-inset-top)) 20px 0; background:linear-gradient(var(--o-bg) 45%,var(--o-sky)); color:var(--o-fg); text-align:center; }
[data-theme="dark"] .oops { --o-bg:#000; --o-sky:#2a0d0d; --o-fg:#fff; --o-soft:#a0a0a0; --o-line:#333; --o-floor:#4d4542; --o-dash:rgb(255 255 255/.3);
  --wall:#3b302e; --base:#2b2220; --frame:#120d0c; --warm:#1f1818; --glass:#2a2121; }
.oops.is-on { --wall:#f4e7d8; --base:#d8c5b0; --sign:#cc0000; --warm:#ffdf9e; --glass:#ffeec9; }
[data-theme="dark"] .oops.is-on { --wall:#6a534c; --base:#4c3b37; --sign:#cc0000; --warm:#ffdf9e; --glass:#ffeec9; }
.oops a { color:inherit; }
.oops :is(a,button):focus-visible { outline:3px solid var(--o-red); outline-offset:3px; }
.oops__bar { position:absolute; top:env(safe-area-inset-top); inset-inline:0; box-sizing:border-box; height:78px; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:0 max(16px,3%); }
.oops__bar a { text-decoration:none; white-space:nowrap; }
.oops__brand { display:flex; align-items:center; gap:10px; font-size:18px; letter-spacing:-.03em; }
.oops__brand img { border-radius:12px; background:linear-gradient(135deg,#ff3333,#cc0000); }
.oops__tools { display:flex; align-items:center; gap:8px; }
.oops__tools button { border:0; background:none; color:inherit; font-family:inherit; font-weight:600; cursor:pointer; }
.oops__lang { display:flex; padding:3px; border:1px solid var(--o-line); border-radius:999px; }
.oops__lang button { min-height:34px; padding:0 12px; border-radius:999px; font-size:13px; }
.oops__lang button[aria-pressed="true"] { background:#cc0000; color:#fff; }
.oops .oops__theme { display:grid; place-items:center; width:42px; height:42px; border-radius:999px; }
.oops__moon { display:none; fill:currentColor; }
[data-theme="dark"] .oops__moon { display:block; }
[data-theme="dark"] .oops__sun { display:none; }

.oops__copy { max-width:820px; margin-top:auto; }
.oops__copy h1 { margin:0; font-size:clamp(28px,min(4.6vw,6svh),56px); font-weight:700; line-height:1.12; letter-spacing:-.035em; text-wrap:balance; }
.oops__copy p { margin:clamp(6px,1.4svh,14px) auto 0; max-width:46ch; color:var(--o-soft); font-size:clamp(15px,1.2vw,17px); line-height:1.6; text-wrap:balance; }
.oops:lang(si) h1 { line-height:1.35; letter-spacing:0; }
.oops__go { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; }
.oops__go > * { box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; min-height:48px; padding:8px 24px; border-radius:999px; border:1px solid var(--o-line); background:var(--o-bg); font-family:inherit; font-size:15.5px; font-weight:600; line-height:1.3; text-decoration:none; cursor:pointer; transition:border-color .2s; }
.oops__go button { border-color:transparent; background:linear-gradient(135deg,#f02b2b,#cc0000); color:#fff; }
.oops__go a:hover { border-color:var(--o-red); }
.oops .oops__mail { padding:6px; font-size:15px; font-weight:600; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:4px; }

/* the street */
.oops__street { position:relative; align-self:stretch; margin-inline:-20px; margin-top:auto; display:grid; justify-items:center; }
.oops__street { --a:min(860px,calc(100vw - 16px),100svh); --u:calc(var(--a) / 694); /* the drawing's width, and one step of its own scale */ }
.oops__street > svg { display:block; width:var(--a); height:auto; overflow:visible; }
.oops__street > i { width:100%; height:clamp(26px,5svh,52px); margin-top:-1px; background:var(--o-floor); border-top:3px solid var(--o-floor); box-shadow:inset 0 8px 0 -6px var(--o-dash); }
.oops .vst-shop { position:static; width:100%; height:100%; }
.oops .vst-shop > text { display:none; }
.oops .vst-shop * { transition:fill .18s; }
.oops .vst-shop > g[clip-path] { opacity:.4; transition:opacity .18s; }
.oops.is-on .vst-shop > g[clip-path] { opacity:1; }
.oops__sign { font-family:inherit; fill:#6f6664; font-size:29px; font-weight:600; letter-spacing:-.5px; transition:fill .18s; }
.oops__sign tspan { fill:#ff6b5e; animation:oops-flick 3.2s linear infinite; }
.oops.is-on .oops__sign, .oops.is-on .oops__sign tspan { fill:#fff; animation:none; }
.oops__found text { fill:#fff1cf; font-size:29px; font-weight:600; letter-spacing:-.5px; }
.oops .vst-host { display:none; }
.oops :is(.oops__beam,.oops__found,.oops__glow) { transition:opacity .18s; }
.oops__glow { opacity:0; }
.oops.is-on .oops__glow { opacity:1; }
.oops.is-on :is(.oops__beam,.oops__found,.oops__spark) { opacity:0; animation:none; }
.oops__spark { animation:oops-spark 3.2s linear infinite; }
.oops__bulb { fill:#f4e3b5; stroke:#b9822a; stroke-width:4; transition:fill .18s; }
.oops.is-on .oops__bulb { fill:#ffd23d; }

/* who walks: in at one side of the street and out at the other, so nobody has to turn */
.oops .oops__walk, .oops__found { position:absolute; top:0; left:calc(50% - var(--a) / 2); width:var(--a); --far:calc(50vw + var(--u) * 150); }
.oops__found { aspect-ratio:694/298; -webkit-mask:radial-gradient(circle at 51.4% 20.2%,#000 calc(var(--u) * 28),transparent calc(var(--u) * 84)) 0 0 / 100% 100% no-repeat; mask:radial-gradient(circle at 51.4% 20.2%,#000 calc(var(--u) * 28),transparent calc(var(--u) * 84)) 0 0 / 100% 100% no-repeat; animation:oops-sweep 20s linear -9s infinite; }
.oops__found svg { display:block; width:100%; }
.oops__search { animation:oops-right 20s linear -9s infinite; }
.oops__fetch { transform:translateX(calc(var(--u) * 170)); animation:oops-left 13s linear -4s infinite; }
@keyframes oops-right { from { transform:translateX(calc(-1 * var(--far))); } to { transform:translateX(var(--far)); } }
/* only the light moves: the letters under it stay where they are */
@keyframes oops-sweep { from { -webkit-mask-position:calc(-1 * var(--far)) 0; mask-position:calc(-1 * var(--far)) 0; } to { -webkit-mask-position:var(--far) 0; mask-position:var(--far) 0; } }
@keyframes oops-left { from { transform:translateX(var(--far)); } to { transform:translateX(calc(-1 * var(--far))); } }
@media (max-width:1023px) { .oops__search, .oops__found { animation-duration:15s; animation-delay:-6s; } .oops__fetch { animation-duration:10s; animation-delay:-3s; } }
@media (min-width:1900px) { .oops__search, .oops__found { animation-duration:28s; animation-delay:-12s; } .oops__fetch { animation-duration:18s; animation-delay:-6s; } }
.oops :is(.fs-bob,.fs-thigh,.fs-shin,.fs-arm,.fs-wave) { transform-box:view-box; transform-origin:0 0; }
.oops .fs-thigh { animation:oops-thigh 1.1s ease-in-out infinite; }
.oops .fs-shin { animation:oops-shin 1.1s ease-in-out infinite; }
.oops .fs-arm { animation:oops-arm 1.1s ease-in-out infinite; }
.oops :is(.fs-thigh,.fs-shin,.fs-arm).is-far { animation-delay:-.55s; }
.oops .fs-bob { animation:oops-bob .55s ease-in-out infinite; }
.oops__fetch :is(.fs-thigh,.fs-shin,.fs-arm) { animation-duration:.8s; }
.oops__fetch :is(.fs-thigh,.fs-shin,.fs-arm).is-far { animation-delay:-.4s; }
.oops__fetch .fs-bob { animation-duration:.4s; }
.oops .oops__still :is(.fs-bob,.fs-thigh,.fs-shin) { animation:none; }
.oops .fs-wave { animation:oops-work .5s ease-in-out infinite alternate; }
@keyframes oops-thigh { 0%,100% { transform:rotate(-24deg); } 50% { transform:rotate(22deg); } }
@keyframes oops-shin { 0%,25%,100% { transform:rotate(4deg); } 50% { transform:rotate(14deg); } 78% { transform:rotate(46deg); } }
@keyframes oops-arm { 0%,100% { transform:rotate(24deg); } 50% { transform:rotate(-24deg); } }
@keyframes oops-bob { 50% { transform:translateY(-9px); } }
@keyframes oops-work { from { transform:rotate(-5deg); } to { transform:rotate(5deg); } }
@keyframes oops-flick { 0%,52%,60%,68%,100% { fill:#6f6664; } 54%,58%,63%,66%,71%,78% { fill:#ff6b5e; } 82% { fill:#6f6664; } }
@keyframes oops-spark { 0%,53%,61%,69%,100% { opacity:0; } 55%,58%,63%,66% { opacity:1; } }

/* inside the public site: under its header, filling what is left of one screen, without the footer */
.home:has(.oops) { min-height:100svh; display:flex; flex-direction:column; }
.home:has(.oops) > main { flex:1 0 auto; display:flex; flex-direction:column; }
.home:has(.oops) .home-foot { display:none; }
.oops--in { flex:1 0 auto; min-height:0; padding-top:clamp(12px,3svh,32px); }
.oops--in .oops__street { --a:min(860px,calc(100vw - 16px),92svh); }
@media (max-width:1023px) { .oops--in .oops__street > i { height:80px; } } /* room for the WhatsApp button */
@media (max-width:420px) { .oops__go { width:100%; max-width:340px; } .oops__go > * { flex:1 1 auto; padding-inline:16px; } }
@media (prefers-reduced-motion:reduce) { .oops * { animation:none !important; transition:none !important; } }
`;
