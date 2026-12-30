'use client';
import { useEffect, useRef } from 'react';

/**
 * A look's video over its photo, silent and looping while `play` is on. It
 * loads nothing before that, and only shows once it is really playing, so the
 * photo stays when a video cannot play. Styles: look-wall.css (.vlookvid).
 */
export function LookVideo({ src, play }: { src: string; play: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !play || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    v.play().catch(() => {});
    return () => { v.pause(); v.currentTime = 0; };
  }, [play]);
  return (
    <video ref={ref} className="vlookvid" src={src} muted loop playsInline preload="none" tabIndex={-1} aria-hidden="true"
      onPlaying={(e) => e.currentTarget.classList.add('is-on')} onPause={(e) => e.currentTarget.classList.remove('is-on')} />
  );
}
