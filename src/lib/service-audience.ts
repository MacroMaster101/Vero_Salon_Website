import type { IconName } from '@/components/ui/icon';
import type { Service } from '@/lib/supabase/types';

export type Audience = 'him' | 'her' | 'kids' | 'both';

/** The choices of the "who is it for" filter. */
export const AUDIENCES: { id: Audience; label: string; icon: IconName }[] = [
  { id: 'both', label: 'Everyone', icon: 'people' }, { id: 'him', label: 'Men', icon: 'man' }, { id: 'her', label: 'Women', icon: 'woman' }, { id: 'kids', label: 'Children', icon: 'child' },
];

/** Who a service is for, read from its name ("Ladies Cut", "Kids' Cut"); most are for all adults. */
export function audienceOf(s: Pick<Service, 'slug' | 'name'>): Audience {
  const hay = `${s.slug} ${s.name}`.toLowerCase();
  if (/\b(kids?|child|children|boys?|girls?|baby|babies|toddlers?)\b/.test(hay)) return 'kids';
  // anything with a beard in it is for men, whatever else the package holds
  if (/\b(beard|shave|moustache)\b/.test(hay)) return 'him';
  const him = /\b(gents?|men'?s?|man|male|barber)\b/.test(hay);
  const her = /\b(ladies|lady|women'?s?|woman|female|bridal|bride|wedding|mani|manicure|makeup|make-up)\b/.test(hay);
  return him && !her ? 'him' : her && !him ? 'her' : 'both';
}

/**
 * Who is in a lookbook photo, read from its title, tag and caption. A photo
 * shows one person, so beauty words count as a woman's look unless the text
 * says "gents" or "kids"; one that says nothing either way is shown to both.
 */
export function lookAudience(g: { title: string; tag: string | null; category: string | null }): Audience {
  const text = `${g.tag ?? ''} ${g.category ?? ''}`;
  const who = audienceOf({ slug: text, name: g.title });
  return who === 'both' && /\b(beauty|facials?|glow|spa|treatment|blow-?dry|nails?|saree)\b/i.test(`${g.title} ${text}`) ? 'her' : who;
}

/** Whether a service belongs in the list for the chosen audience. */
export function suits(s: Pick<Service, 'slug' | 'name'>, who: Audience): boolean {
  const of = audienceOf(s);
  return who === 'both' || of === who || (of === 'both' && who !== 'kids');
}
