'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** The box around a drawn scene: .is-up once it has been reached, .is-live only
    while it is on screen, so nothing moves (or uses battery) out of sight. */
export function LiveScene({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) el.classList.add('is-up');
      el.classList.toggle('is-live', !!e?.isIntersecting);
    }, { threshold: .3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div className={className} ref={ref} aria-hidden="true">{children}</div>;
}
