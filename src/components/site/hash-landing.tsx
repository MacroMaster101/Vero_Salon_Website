'use client';
import { useEffect } from 'react';

const LET_GO = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

/** On a slow computer the browser gives up its jump to "#faq" while the page is still loading, and the visitor
    stays at the top. This finishes the jump, unless the page has moved or the visitor has touched it. */
export function HashLanding() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!id || nav?.type !== 'navigate') return; // going back or refreshing keeps its own place
    let left = 12;
    const stop = () => { window.clearInterval(timer); for (const e of LET_GO) window.removeEventListener(e, stop); };
    const timer = window.setInterval(() => {
      if (window.scrollY > 0) { stop(); return; }
      if (document.readyState !== 'complete') return;
      if (left-- === 0) { stop(); return; }
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }, 250);
    for (const e of LET_GO) window.addEventListener(e, stop, { passive: true });
    return stop;
  }, []);
  return null;
}
