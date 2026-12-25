import type { Service } from '@/lib/supabase/types';

export type Audience = 'him' | 'her' | 'both';

/** Who a service is for, read from its name ("Ladies Cut", "Beard Cut Only"); most are for everyone. */
export function audienceOf(s: Service): Audience {
  const hay = `${s.slug} ${s.name}`.toLowerCase();
  const him = /\b(gents?|men'?s?|man|male|boys?|beard|shave|moustache|barber)\b/.test(hay);
  const her = /\b(ladies|lady|women'?s?|woman|female|girls?|bridal|bride|wedding|mani|pedi|manicure|pedicure|makeup|make-up)\b/.test(hay);
  return him && !her ? 'him' : her && !him ? 'her' : 'both';
}
