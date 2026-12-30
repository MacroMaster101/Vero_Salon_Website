'use client';
import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n/locale-context';

type Parts = { id: string; heading: string }[];

/** The contents: beside the text on wide screens, with the part being read marked; folded above it on small ones. */
export function LegalIndex({ parts }: { parts: Parts }) {
  const tr = useT();
  const [on, setOn] = useState(parts[0]?.id);
  const ids = parts.map((p) => p.id).join(' ');
  useEffect(() => {
    // the part that crosses a line a third of the way down the screen
    const io = new IntersectionObserver((seen) => { for (const e of seen) if (e.isIntersecting) setOn(e.target.id); }, { rootMargin: '-33% 0px -66% 0px' });
    for (const id of ids.split(' ')) { const el = document.getElementById(id); if (el) io.observe(el); }
    return () => io.disconnect();
  }, [ids]);
  const list = <ol>{parts.map((p) => <li key={p.id}><a href={`#${p.id}`} aria-current={on === p.id ? 'location' : undefined}>{tr(p.heading)}</a></li>)}</ol>;
  return <>
    <nav className="vlegal__index" aria-label={tr('On this page')}>{list}</nav>
    <details className="vlegal__jump" onClick={(e) => { if ((e.target as Element).closest('a')) e.currentTarget.open = false; }}>
      <summary>{tr('On this page')}</summary>{list}
    </details>
  </>;
}
