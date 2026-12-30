'use server';
import { saveProblem } from '@/lib/admin/save-problem';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/supabase/auth';
import { mergeOrder } from './order';

const inputSchema = z.object({
  table: z.enum(['gallery', 'services', 'service_categories', 'stylists']),
  ids: z.array(z.string().min(1).max(100)).min(1).max(1000),
});
export type OrderedTable = z.infer<typeof inputSchema>['table'];

const PATHS: Record<OrderedTable, string[]> = {
  gallery: ['/admin/gallery', '/owner/photos', '/lookbook', '/'],
  services: ['/admin/services', '/owner/services', '/services', '/book', '/'],
  service_categories: ['/admin/services', '/owner/services', '/services', '/book', '/'],
  stylists: ['/admin/stylists', '/owner/team', '/stylists', '/book', '/'],
};

/** Saves the order of cards after one was dragged. `ids`: the cards on screen, in their new order. */
export async function saveOrder(table: OrderedTable, ids: string[]): Promise<{ ok: true } | { error: string }> {
  await requireRole(['owner'], '/owner');
  const parsed = inputSchema.safeParse({ table, ids });
  if (!parsed.success) return { error: 'Invalid input' };
  const sb = await createClient();
  const key = parsed.data.table === 'service_categories' ? 'slug' : 'id';
  const { data, error } = await sb.from(parsed.data.table).select('*').order('sort_order');
  if (error) return { error: saveProblem(error) };
  const was = new Map((data as unknown as Record<string, unknown>[]).map((r) => [String(r[key]), Number(r.sort_order)]));
  const next = mergeOrder([...was.keys()], parsed.data.ids);
  const results = await Promise.all(next.flatMap((id, i) => (was.get(id) === i + 1 ? []
    : [sb.from(parsed.data.table).update({ sort_order: i + 1 }).eq(key as never, id as never)])));
  const failed = results.find((r) => r.error);
  for (const p of PATHS[parsed.data.table]) revalidatePath(p);
  return failed?.error ? { error: saveProblem(failed.error) } : { ok: true };
}
