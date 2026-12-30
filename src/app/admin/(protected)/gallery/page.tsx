import { SiteLink } from '@/components/admin/site-link';
import { requireRole } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { LoadError } from '@/components/admin/load-error';
import { GalleryList } from './gallery-list';
import { getStoredLookCategories } from '@/lib/queries';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function GalleryPage() {
  await requireRole(['webdev'], '/admin/gallery');
  const sb = await createClient();
  const [{ data: items, error }, stored] = await Promise.all([sb.from('gallery').select('*').order('sort_order'), getStoredLookCategories()]);
  return (
    <div className="apage">
      <div className="ahead">
        <AdminTitle icon="image" eyebrow="Lookbook" title="Gallery" />
        <SiteLink href="/lookbook" />
      </div>
      <LoadError what="gallery" error={error} />
      <GalleryList items={items ?? []} stored={stored} />
    </div>
  );
}
