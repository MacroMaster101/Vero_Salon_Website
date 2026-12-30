import { SiteLink } from '@/components/admin/site-link';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { GalleryList } from '@/app/admin/(protected)/gallery/gallery-list';
import { Icon } from '@/components/ui/icon';
import { getStoredLookCategories } from '@/lib/queries';
import { AdminTitle } from '@/components/admin/admin-title';

export default async function OwnerPhotosPage() {
  await requireRole(['owner'], '/owner/photos');
  const sb = await createClient();
  const [{ data: items }, stored] = await Promise.all([sb.from('gallery').select('*').order('sort_order'), getStoredLookCategories()]);
  return (
    <div className="apage">
      <Link href="/owner" className="oback"><Icon name="arrowLeft" className="ic" /> Home</Link>
      <div className="ahead">
        <AdminTitle icon="image" eyebrow="Lookbook" title="Photos" />
        <SiteLink href="/lookbook" />
      </div>
      <GalleryList items={items ?? []} stored={stored} />
    </div>
  );
}
