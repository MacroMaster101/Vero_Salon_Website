import { SiteSkeleton } from '@/components/site/page-skeleton';

// First load or refresh, until the header and data arrive. (The home page's splash
// plays above this, see components/site/splash.tsx.)
export default function Loading() {
  return <SiteSkeleton />;
}
