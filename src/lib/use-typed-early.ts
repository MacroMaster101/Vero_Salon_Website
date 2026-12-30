'use client';
import { useLayoutEffect, useRef } from 'react';

/** For boxes whose value lives in state. A page can be typed in before its scripts are
 *  ready; state is still empty then, and the next redraw would wipe what was typed.
 *  Put the returned ref on the box: once ready, what is already in it goes into state. */
export function useTypedEarly(value: string | boolean | undefined, take?: (typed: string, box: HTMLInputElement) => void) {
  const box = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (el && take && (typeof value === 'boolean' ? el.checked : el.value) !== value) take(el.value, el);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, as the page wakes up
  }, []);
  return box;
}
