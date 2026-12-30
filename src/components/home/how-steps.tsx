'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { useT } from '@/lib/i18n/locale-context';

/* img: the large photo; img2: a smaller photo overlapping its corner (each step
   shows one woman and one man, so the walkthrough reads as for everyone) */
export type HowStep = { title: string; text: string; img: string; alt: string; img2?: string; alt2?: string };
export type HowPath = { id: string; label: string; note: string; steps: HowStep[] };

const AUTO_MS = 5200;
/* after a click, tap or swipe, hold the chosen step this long, then play on */
const HOLD_MS = 8000;
const THROW_PX = 64;    // swipe distance that turns the deck

/* how far back a card sits in the deck (0 = front), and its fan angle */
const depthOf = (i: number, active: number, n: number) => (i - active + n) % n;
const fanOf = (d: number) => (d === 0 ? 0 : (d % 2 ? -1 : 1) * (1.6 + d * 1.4));

/* Homepage "How it works": an image-led walkthrough of a visit, with a switch
   between the two ways to come in: booking ahead, or walking in (we are open
   all day and any free stylist takes you).
   The switch and its note sit centred on top. PC/tablet: the steps are a
   timeline on the left (numbered dots joined by a line that fills as a step
   plays) and a large photo stage on the right that cross-fades (with a slow
   zoom) to the active step's photo.
   Phones: a deck of tall photo cards, the ones behind fanned and peeking
   below, with story-style bars on top. When a step is done its card is
   thrown off to the left and tucks in at the back of the deck. Tap the card
   for the next step, swipe left for the next, swipe right to bring the last
   one back.
   On every size the steps advance on their own while the section is on screen
   (a bar fills for the active step). Hovering does not stop them. Clicking a
   step (or a tap / swipe on a phone) shows that step and holds it for a few
   seconds, then they play on; they also wait while the keyboard is in them.
   Styles: section-polish.css §21, visit-steps.css (layout and timeline).
   Reduced motion: no autoplay, no zoom. */
export function HowSteps({ paths, stepLabel, intro, footer }: { paths: HowPath[]; stepLabel: string; intro?: ReactNode; footer?: ReactNode }) {
  const [pathIndex, setPathIndex] = useState(0);
  const path = paths[pathIndex] ?? paths[0]!;
  const steps = path.steps;
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touchTimer = useRef(0);
  /* the card that just left the front: thrown out (dir 1) from where the
     finger let go (x, r), or the card that came back in (dir -1) */
  const [moved, setMoved] = useState<{ i: number; dir: 1 | -1; x: number; r: number; key: number } | null>(null);
  const drag = useRef<{ id: number; x: number; dx: number; on: boolean } | null>(null);
  const deck = useRef<HTMLDivElement>(null);

  // only run the autoplay while the section is visible
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const tr = useT();
  const [reduced, setReduced] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mq = window.matchMedia('(min-width: 900px)');
    const sync = () => { setReduced(rm.matches); setWide(mq.matches); };
    sync();
    rm.addEventListener('change', sync);
    mq.addEventListener('change', sync);
    return () => { rm.removeEventListener('change', sync); mq.removeEventListener('change', sync); };
  }, []);
  useEffect(() => () => window.clearTimeout(touchTimer.current), []);

  // one step on or back; on phones the deck shows the throw / the return
  const turn = (dir: 1 | -1, x = 0, r = 0) => {
    const n = steps.length;
    setMoved({ i: dir === 1 ? active : (active - 1 + n) % n, dir, x, r, key: Date.now() });
    setActive((active + dir + n) % n);
  };

  const playing = inView && !focused && !touched && !reduced;
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => turn(1), AUTO_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, active, steps.length, pathIndex]);

  const pickPath = (i: number) => {
    if (i === pathIndex) return;
    setPathIndex(i);
    setActive(0);
    setMoved(null);
  };

  // phones: the front card follows the finger; let go past THROW_PX to turn
  const setDrag = (dx: number) => {
    deck.current?.style.setProperty('--dx', `${dx}px`);
    deck.current?.style.setProperty('--dr', `${dx / 14}deg`);
  };
  const onDeckDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, dx: 0, on: false };
  };
  const onDeckMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    d.dx = e.clientX - d.x;
    if (!d.on && Math.abs(d.dx) > 6) {
      d.on = true;
      try { deck.current?.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      deck.current?.classList.add('is-dragging');
    }
    if (d.on) setDrag(d.dx);
  };
  const onDeckUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    deck.current?.classList.remove('is-dragging');
    setDrag(0);
    onTouch();
    if (!d.on) { if (e.type === 'pointerup') turn(1); return; }   // a tap: next step
    if (d.dx <= -THROW_PX) turn(1, d.dx, d.dx / 14);
    else if (d.dx >= THROW_PX) turn(-1);
  };

  const onTouch = () => {
    setTouched(true);
    window.clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => setTouched(false), HOLD_MS);
  };

  return (
    <div
      ref={root}
      className={`how-steps${playing ? ' is-playing' : ''}`}
      style={{ ['--how-ms' as string]: `${AUTO_MS}ms` }}
      onTouchStart={onTouch}
      onFocus={e => { if ((e.target as HTMLElement).matches(':focus-visible')) setFocused(true); }}
      onBlur={() => setFocused(false)}
    >
      <div className="how-steps__top">
        {intro}
        <div className="how__switch" role="tablist" aria-label={paths.map(p => p.label).join(' / ')}>
          {paths.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === pathIndex}
              className={`how__tab${i === pathIndex ? ' is-active' : ''}`}
              onClick={() => pickPath(i)}
            >{p.label}</button>
          ))}
        </div>
        <p className="how__note" key={`note-${path.id}`}>{path.note}</p>
      </div>

      <div className="how-steps__grid">
        <div className="how-steps__col">
          <ol className="how-steps__list" key={`list-${path.id}`}>
            {steps.map((step, i) => (
              <li key={step.title} className={`how-step${i === active ? ' is-active' : ''}`}>
                <button type="button" className="how-step__btn" aria-current={i === active ? 'step' : undefined} onClick={() => { onTouch(); setMoved(null); setActive(i); }}>
                  <span className="how-step__num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="how-step__body">
                    <span className="how-step__title">{step.title}</span>
                    <span className="how-step__text"><span>{step.text}</span></span>
                  </span>
                </button>
                <span className="how-step__bar" aria-hidden="true"><span key={`${i}-${active}-${playing}`} /></span>
              </li>
            ))}
          </ol>

          {/* phones: the deck */}
          <div
            ref={deck}
            className="how-deck"
            key={`deck-${path.id}`}
            role="group"
            aria-roledescription="carousel"
            aria-label={path.label}
            aria-live={playing ? 'off' : 'polite'}
            onPointerDown={onDeckDown}
            onPointerMove={onDeckMove}
            onPointerUp={onDeckUp}
            onPointerCancel={onDeckUp}
            onDragStart={e => e.preventDefault()}
          >
            <div className="how-deck__bars" aria-hidden="true">
              {steps.map((step, i) => (
                <span key={step.title} className={i < active ? 'is-done' : i === active ? 'is-active' : undefined}>
                  <i key={`${active}-${playing}`} />
                </span>
              ))}
            </div>
            {steps.map((step, i) => {
              const d = depthOf(i, active, steps.length);
              const isMoved = moved && moved.i === i;
              const cls = `how-card${d === 0 ? ' is-front' : ''}${isMoved ? (moved.dir === 1 ? ' is-thrown' : ' is-back') : ''}`;
              return (
                <article
                  key={isMoved ? `${step.title}-${moved.key}` : step.title}
                  className={cls}
                  aria-hidden={d !== 0}
                  style={{
                    ['--d' as string]: d,
                    ['--fan' as string]: `${fanOf(d)}deg`,
                    ['--from-x' as string]: isMoved ? `${moved.x}px` : '0px',
                    ['--from-r' as string]: isMoved ? `${moved.r}deg` : '0deg',
                    zIndex: steps.length - d,
                  }}
                >
                  <span className="how-card__media">
                    <Image src={step.img} alt={d === 0 ? step.alt : ''} fill sizes="(max-width: 899px) 140vw, 1px" quality={90} draggable={false} />
                  </span>
                  {step.img2 && <span className="how-card__inset"><Image src={step.img2} alt={d === 0 ? step.alt2 ?? '' : ''} fill sizes="(max-width: 899px) 40vw, 1px" quality={90} draggable={false} /></span>}
                  <span className="how-card__body">
                    <span className="how-card__num">{stepLabel} {i + 1}/{steps.length}</span>
                    <b className="how-card__title">{step.title}</b>
                    <span className="how-card__text">{step.text}</span>
                  </span>
                </article>
              );
            })}
          </div>
          {/* the deck is swiped; these are for keyboards and screen readers (shown when focused) */}
          <div className="how-deck__nav">
            <button type="button" onClick={() => { onTouch(); turn(-1); }}>{tr('Previous step')}</button>
            <button type="button" onClick={() => { onTouch(); turn(1); }}>{tr('Next step')}</button>
          </div>
          {footer && <div className="how-steps__foot">{footer}</div>}
        </div>

        <div className="how-steps__stage" aria-hidden={!wide} key={`stage-${path.id}`}>
          <div className="how-stage__main">
            {steps.map((step, i) => (
              <figure key={step.img} className={`how-stage__slide${i === active ? ' is-active' : ''}`}>
                <Image src={step.img} alt={step.alt} fill sizes="(max-width: 899px) 1px, 44vw" quality={90} />
              </figure>
            ))}
            <span className="how-stage__chip" key={active}>
              <b>{stepLabel} {active + 1}/{steps.length}</b>
              <span>{steps[active]?.title}</span>
            </span>
          </div>
          {steps.some(step => step.img2) && (
            <div className="how-stage__inset">
              {steps.map((step, i) => step.img2 && (
                <figure key={step.img2} className={`how-stage__slide${i === active ? ' is-active' : ''}`}>
                  <Image src={step.img2} alt={step.alt2 ?? ''} fill sizes="(max-width: 899px) 1px, 20vw" quality={90} />
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
