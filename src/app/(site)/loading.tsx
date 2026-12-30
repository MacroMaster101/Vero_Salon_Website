import { PageSkeleton } from '@/components/site/page-skeleton';

// Moving between pages: the header stays and the next page's outline shows.
export default function Loading() {
  return <PageSkeleton />;
}
