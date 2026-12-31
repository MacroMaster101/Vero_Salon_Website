'use client';

import { ErrorScene } from '@/components/site/error-scene';
import { useLocale } from '@/lib/i18n/locale-context';

// A public page that breaks: the site's own header stays, so the scene brings none.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorScene broken="page" locale={useLocale()} bar={false} retry={retry} />;
}
