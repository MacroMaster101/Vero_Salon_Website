import type { createClient } from '@/lib/supabase/server';
import type { OrderedTable } from './order-actions';

/** A new card goes to the end; it is dragged into place from there. */
export async function nextPlace(sb: Awaited<ReturnType<typeof createClient>>, table: OrderedTable): Promise<number> {
  const { data } = await sb.from(table).select('sort_order').order('sort_order', { ascending: false }).limit(1);
  return (data?.[0]?.sort_order ?? 0) + 1;
}
