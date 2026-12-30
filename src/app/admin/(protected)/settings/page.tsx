import { t } from '@/lib/i18n/translations';
import { getLocale } from '@/app/locale-action';
import { requireRole } from '@/lib/supabase/auth';
import { env } from '@/lib/env';
import { getAlertTargets } from '@/lib/settings/alerts';
import { getSiteSettings } from '@/lib/settings/get';
import { AdminTitle } from '@/components/admin/admin-title';
import { SiteLink } from '@/components/admin/site-link';
import { SettingsForm } from './settings-form';
import '@/app/admin-settings.css';

export default async function SettingsPage() {
  const locale = await getLocale();
  await requireRole(['webdev'], '/admin/settings');
  const [settings, alerts] = await Promise.all([getSiteSettings(), getAlertTargets()]);
  // only whether each key is there: the keys themselves never leave the server
  const keys = {
    email: !!process.env.RESEND_API_KEY,
    whatsapp: !!(env.whatsappAccessToken && env.whatsappPhoneNumberId),
    holidays: !!env.googleCalendarKey,
  };
  return (
    <div className="apage">
      <div className="ahead"><AdminTitle icon="cog" eyebrow="Website" title="Web settings" /><SiteLink href="/" /></div>
      <p className="lead apage__lead">{t('What visitors can do on the website, and who hears about bookings.', locale)}</p>
      <SettingsForm settings={settings} alerts={alerts} keys={keys} />
    </div>
  );
}
