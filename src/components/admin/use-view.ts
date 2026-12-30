'use client';
import { useSearchParams } from 'next/navigation';

/** Which part of a dashboard page is open, kept in its address (?view=…), so the
    browser's Back button and a refresh work. Changes without asking the server. */
export function useView(): [string | null, (view: string | null) => void] {
  const view = useSearchParams().get('view');
  return [view, (next) => {
    window.history.pushState(null, '', next ? `?view=${encodeURIComponent(next)}` : window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }];
}
