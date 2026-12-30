'use client';
import { useEffect, useRef } from 'react';
import { CategoryScene } from '@/components/site/category-scenes';

/** The salon at work under "Your visit" on desktop, a different scene for each category. Styles: price-list.css, category-scenes.css. */
export function VisitScene({ category }: { category: string | undefined }) {
  const box = useRef<HTMLDivElement>(null);
  // The WhatsApp button hides while it would lie over the visit's own text.
  useEffect(() => {
    const visit = box.current!.parentElement!.querySelector<HTMLElement>('.vprice__visit')!;
    const fab = () => document.querySelector<HTMLElement>('.wa-fab');
    let frame = 0;
    let over = false;
    const place = () => {
      frame = 0;
      const f = fab()?.getBoundingClientRect();
      const v = visit.getBoundingClientRect();
      // below 1200px the visit is a bar and price-list.css takes care of it
      const covers = innerWidth >= 1200 && !!f && f.left < v.right && f.top < v.bottom + 4 && f.bottom > v.top;
      if (covers !== over) fab()?.classList.toggle('is-over-visit', over = covers);
    };
    const plan = () => { frame ||= requestAnimationFrame(place); };
    const sizes = new ResizeObserver(plan);
    sizes.observe(visit);
    window.addEventListener('scroll', plan, { passive: true });
    window.addEventListener('resize', plan, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener('scroll', plan);
      window.removeEventListener('resize', plan);
      fab()?.classList.remove('is-over-visit');
    };
  }, []);
  return <div className="vprice__scene" ref={box}><CategoryScene category={category} /></div>;
}
