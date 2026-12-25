import type { IconName } from '@/components/ui/icon';

/** Every public page, as the footer lists them. */
export const SITE_NAVIGATION = [
  { id: 'services', label: 'Services', href: '/services' },
  { id: 'bridal', label: 'Bride & groom', href: '/bridal' },
  { id: 'looks', label: 'Lookbook', href: '/lookbook' },
  { id: 'team', label: 'Stylists', href: '/stylists' },
  { id: 'about', label: 'Story', href: '/about' },
  { id: 'reviews', label: 'Reviews', href: '/reviews' },
  { id: 'visit', label: 'Visit', href: '/visit' },
  { id: 'faq', label: 'FAQ', href: '/visit#faq' },
] as const;

/** One line inside a dropdown: where it goes, and the photo shown beside the list while it is pointed at. */
export type MenuLink = { href: string; label: string; note: string; icon: IconName; photo: string };
/** A top-level menu entry. `sections` are the homepage sections that light it up while they are on screen. */
export type MenuGroup = { id: string; label: string; href: string; sections: string[]; links: MenuLink[] };
/** A service category as the menu needs it (built on the server from the live price list). */
export type MenuCategory = { slug: string; name: string; note: string };

const CATEGORY_LOOK: Record<string, { icon: IconName; photo: string }> = {
  hair: { icon: 'scissors', photo: '/images/pages/svc-hair.webp' },
  packages: { icon: 'tag', photo: '/images/pages/svc-packages.webp' },
  grooming: { icon: 'user', photo: '/images/pages/svc-beard.webp' },
  beauty: { icon: 'star', photo: '/images/pages/svc-facial.webp' },
};
const OTHER_LOOK = { icon: 'scissors' as IconName, photo: '/images/pages/svc-colour.webp' };

/** The header menu. Services lists the salon's own categories, so it follows Admin → Services. */
export function siteMenu(categories: MenuCategory[]): MenuGroup[] {
  return [
    { id: 'services', label: 'Services', href: '/services', sections: ['services'], links: [
      ...categories.map((c) => ({ href: `/services?c=${c.slug}`, label: c.name, note: c.note, ...(CATEGORY_LOOK[c.slug] ?? OTHER_LOOK) })),
      { href: '/bridal', label: 'Bride & groom', note: 'Everything for the wedding day', icon: 'calendar', photo: '/images/pages/wedding-hero.webp' },
    ] },
    { id: 'looks', label: 'Lookbook', href: '/lookbook', sections: ['looks'], links: [] },
    { id: 'salon', label: 'The salon', href: '/about', sections: ['about', 'team', 'reviews'], links: [
      { href: '/about', label: 'Our story', note: 'Who we are and how we work', icon: 'home', photo: '/images/pages/story-team.webp' },
      { href: '/stylists', label: 'Our stylists', note: 'Meet the team at both salons', icon: 'people', photo: '/images/visit/free-m.webp' },
      { href: '/reviews', label: 'Reviews', note: 'What guests say, and rate your visit', icon: 'star', photo: '/images/pages/guest-smile.webp' },
    ] },
    { id: 'visit', label: 'Visit', href: '/visit', sections: ['how', 'faq', 'visit'], links: [
      { href: '/visit', label: 'Salons and hours', note: 'Maps, phones and opening times', icon: 'pin', photo: '/images/visit/interior.webp' },
      { href: '/visit#how', label: 'How it works', note: 'Book ahead or just walk in', icon: 'clock', photo: '/images/visit/walkin-w.webp' },
      { href: '/visit#faq', label: 'Questions', note: 'Parking, deposits, walk-ins and more', icon: 'help', photo: '/images/visit/consult-m.webp' },
    ] },
  ];
}

/** The side menu on phones: every page one tap away, nothing folded up. */
export const SIDE_MENU: { href: string; label: string; icon: IconName; sections: string[] }[] = [
  { href: '/services', label: 'Services and prices', icon: 'scissors', sections: ['services'] },
  { href: '/bridal', label: 'Bride & groom', icon: 'calendar', sections: [] },
  { href: '/lookbook', label: 'Lookbook', icon: 'image', sections: ['looks'] },
  { href: '/stylists', label: 'Our stylists', icon: 'people', sections: ['team'] },
  { href: '/about', label: 'Our story', icon: 'home', sections: ['about'] },
  { href: '/reviews', label: 'Reviews', icon: 'star', sections: ['reviews'] },
  { href: '/visit', label: 'Salons and hours', icon: 'pin', sections: ['visit', 'how'] },
  { href: '/visit#faq', label: 'Questions', icon: 'help', sections: ['faq'] },
];

/** Is this entry the one the visitor is on? On the homepage it follows the section on screen. */
export function isMenuGroupActive(group: MenuGroup, path: string, section: string) {
  if (path === '/') return group.sections.includes(section);
  return group.href === path || group.links.some((link) => link.href.split('#')[0] === path);
}
