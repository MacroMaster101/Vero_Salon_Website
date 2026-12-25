'use client';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { HomeEffects } from '@/components/home/home-effects';
import { MotionEffects } from '@/components/site/motion-effects';

export function SiteSurface({ children }: { children: ReactNode }) {
  const path = usePathname();
  return <div className={`home home--studio${path !== '/' ? ' home--inner' : ''}`} id="top"><HomeEffects path={path} /><MotionEffects path={path} />{children}</div>;
}
