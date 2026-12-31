'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DayScene } from '@/components/site/day-scene';
import { ImgSlot } from '@/components/site/img-slot';

export type DayMoment = { /** hours since midnight; 24 is midnight */ at: number; time: string; title: string; text: string; photo: string; alt: string };

// the sky from top to horizon through the day
const SKY: [number, number[], number[]][] = [
  [10, [38, 122, 196], [170, 217, 243]],
  [13, [24, 106, 190], [138, 203, 240]],
  [16, [47, 110, 170], [255, 205, 140]],
  [18.3, [74, 56, 128], [255, 138, 84]],
  [20, [20, 26, 66], [92, 66, 128]],
  [24, [6, 10, 30], [30, 42, 92]],
];
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * k)).join(' ')})`;

function clock(hours: number, sinhala: boolean) {
  const minutes = Math.round(hours * 12) * 5;
  const h = Math.floor(minutes / 60) % 24;
  const digits = `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`;
  return sinhala ? `${!h ? 'රෑ' : h < 12 ? 'පෙ.ව.' : 'ප.ව.'} ${digits}` : `${digits} ${h < 12 ? 'AM' : 'PM'}`;
}

/**
 * A time-lapse of one day at the salon. All photos are the same room from the
 * same spot. The card stays while the page scrolls and the light and the people
 * change; the sun crosses the sky over the drawn salon (day-scene.tsx), sets, and the moon comes up.
 * Styles: story-page.css (.vlapse).
 */
export function DayStory({ moments, heading, label, sinhala }: { moments: DayMoment[]; heading: string; label: string; sinhala: boolean }) {
  const track = useRef<HTMLElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const [now, setNow] = useState(0);
  const last = moments.length - 1;

  useEffect(() => {
    const el = track.current!;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (!digits.current) return; // a last frame can come after the page has been left
      const box = el.getBoundingClientRect();
      const p = last * clamp(-box.top / Math.max(1, box.height - innerHeight));
      const i = Math.min(last - 1, Math.floor(p));
      // each hour rests for a moment before the next one comes
      const step = clamp((p - i - 0.18) / 0.64);
      const hours = moments[i]!.at + (moments[i + 1]!.at - moments[i]!.at) * step;
      const s = Math.max(0, SKY.findIndex(([h]) => h >= hours) - 1), from = SKY[s]!, to = SKY[s + 1]!, k = clamp((hours - from[0]) / (to[0] - from[0]));
      const set = (name: string, value: string | number) => el.style.setProperty(name, String(value));
      set('--sky', mix(from[1], to[1], k)); set('--low', mix(from[2], to[2], k));
      set('--sun', `${(hours - 12) * 15}deg`); set('--moon', `${(hours - 24) * 15}deg`);
      set('--night', clamp((hours - 17.8) / 1.8)); set('--gone', p / last);
      digits.current.textContent = clock(hours, sinhala);
      setNow(i + Math.round(step));
    };
    const plan = () => { frame ||= requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', plan, { passive: true });
    window.addEventListener('resize', plan, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', plan); window.removeEventListener('resize', plan); };
  }, [moments, last, sinhala]);

  const go = (i: number) => {
    const box = track.current!.getBoundingClientRect();
    window.scrollTo({ top: scrollY + box.top + (box.height - innerHeight) * (i / last), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <section className="vlapse" ref={track} aria-labelledby="vlapse-title" style={{ '--n': moments.length } as CSSProperties}>
      <div className="home-wrap vlapse__stage">
        <div className="vlapse__card">
          <h2 id="vlapse-title">{heading}</h2>
          <span className="vlapse__time" ref={digits} aria-hidden="true">{clock(moments[0]!.at, sinhala)}</span>
          <DayScene now={now} />
          <div className="vlapse__photos">
            {moments.map((m, i) => <figure key={m.at} aria-hidden={i !== now} className={i <= now ? 'is-on' : undefined}><ImgSlot src={m.photo} alt={m.alt} sizes="(max-width: 767px) 165vw, (max-width: 1199px) 125vw, 80vw" /></figure>)}
          </div>
          <ol>
            {moments.map((m, i) => <li key={m.at} className={i === now ? 'is-on' : undefined}><span className="sr-only">{m.time}</span><h3>{m.title}</h3><p>{m.text}</p></li>)}
          </ol>
          <nav aria-label={label}>
            {moments.map((m, i) => <button key={m.at} type="button" aria-current={i === now ? 'step' : undefined} onClick={() => go(i)}>{m.time}</button>)}
          </nav>
        </div>
      </div>
    </section>
  );
}
