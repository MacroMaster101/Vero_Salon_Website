import { t } from '@/lib/i18n/translations';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '@/lib/support';

/** "Problem with the website?" and the address, on one quiet line. Style: globals.css. */
export const SupportLine = ({ locale }: { locale: string }) => (
  <p className="vsupport"><span>{t('Problem with the website?', locale)}</span><a href={SUPPORT_MAILTO}>{SUPPORT_EMAIL}</a></p>
);
