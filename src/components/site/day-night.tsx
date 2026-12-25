'use client';
import { useState, type CSSProperties } from 'react';
import { ImgSlot } from '@/components/site/img-slot';

/**
 * The same room by day and by night: dragging across the photo wipes from one
 * to the other. A native range input does the work, so it drags, taps and
 * moves with the arrow keys. Styles: pages.css (.vdn).
 */
export function DayNight({ day, night, alt, dayLabel, nightLabel, label }: { day: string; night: string; alt: string; dayLabel: string; nightLabel: string; label: string }) {
  const [at, setAt] = useState(56);
  return (
    <div className="vdn" style={{ '--at': `${at}%` } as CSSProperties}>
      <ImgSlot src={night} alt={alt} sizes="(max-width: 1440px) 100vw, 1440px" />
      <div className="vdn__day" aria-hidden="true"><ImgSlot src={day} alt="" sizes="(max-width: 1440px) 100vw, 1440px" /></div>
      <span className={`vdn__tag is-day${at < 16 ? ' is-off' : ''}`}>{dayLabel}</span>
      <span className={`vdn__tag is-night${at > 84 ? ' is-off' : ''}`}>{nightLabel}</span>
      <i className="vdn__bar" aria-hidden="true"><b /></i>
      <input type="range" min={0} max={100} value={at} aria-label={label} aria-valuetext={at >= 50 ? dayLabel : nightLabel} onChange={(e) => setAt(Number(e.target.value))} />
    </div>
  );
}
