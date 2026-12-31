'use client';

import { ErrorScene } from '@/components/site/error-scene';
import { useLocale } from '@/lib/i18n/locale-context';

// Anything outside the public pages (Next 16: `retry` re-renders the segment).
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorScene broken="page" locale={useLocale()} retry={retry} />;
}
