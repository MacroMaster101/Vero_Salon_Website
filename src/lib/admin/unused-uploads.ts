// Clears uploaded files out of storage once nothing on the site uses them.
import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import { uploadKey } from './image-url';

/** Every column that can hold the link of an uploaded photo or video. */
const PLACES = [['gallery', 'image_url'], ['gallery', 'video_url'], ['services', 'image_url'], ['service_categories', 'image_url'], ['stylists', 'avatar_url']] as const;

/**
 * Call after a row was deleted or got another photo, with the links it had.
 * Only files from the admin's own upload folder are removed, so the site's
 * built-in pictures always stay; and one that a look, service, category,
 * stylist or page text still uses stays too. When a check fails the file is
 * kept: a spare file is better than a missing photo. Never throws.
 */
export async function removeUnusedUploads(links: (string | null | undefined)[]): Promise<void> {
  try {
    const sb = createAdminClient();
    for (const link of new Set(links)) {
      const key = link && uploadKey(link);
      if (!key) continue;
      const name = key.split('/').pop()!;
      const uses = await Promise.all(PLACES.map(([table, column]) => sb.from(table).select('*', { count: 'exact', head: true }).like(column, `%${name}%`)));
      if (uses.some((u) => u.error || u.count === null || u.count > 0)) continue;
      const texts = await sb.from('site_content').select('value');
      if (texts.error || JSON.stringify(texts.data).includes(name)) continue;
      const { error } = await sb.storage.from('media').remove([key]);
      if (error) console.error('[uploads] could not remove a file:', error.message);
    }
  } catch (err) {
    console.error('[uploads] clean-up skipped:', err);
  }
}
