import { SiteLink } from '@/components/admin/site-link';
import { requireRole } from '@/lib/supabase/auth';
import { getSiteContent } from '@/lib/content/get';
import { getBusinessHours } from '@/lib/queries';
import { StoryForm, HeroForm, StatsForm, ContactForm, HoursForm } from './content-forms';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function ContentPage() {
  await requireRole(['webdev'], '/admin/content');
  const [story, hero, stats, contact, hours] = await Promise.all([
    getSiteContent('story'),
    getSiteContent('hero'),
    getSiteContent('stats'),
    getSiteContent('contact'),
    getBusinessHours(),
  ]);
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="pen" eyebrow="Homepage" title="Content" />
        <SiteLink href="/" />
      </div>
      <div className="acontent-grid">
        <HeroForm content={hero} />
        <StatsForm content={stats} />
        <StoryForm content={story} />
        <HoursForm hours={hours} />
        <ContactForm content={contact} />
      </div>
    </div>
  );
}
