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
/** A top-level menu entry. `note`, `photo` and `focus` (which part of the photo to keep) make its card in the phone menu; `sections` are the homepage sections that light it up while they are on screen. */
export type MenuGroup = { id: string; label: string; note: string; photo: string; focus?: string; href: string; sections: string[]; links: MenuLink[] };
/** A service category as the menu needs it (built on the server from the live price list). */
export type MenuCategory = { slug: string; name: string; note: string };

const CATEGORY_LOOK: Record<string, { icon: IconName; photo: string }> = {
  hair: { icon: 'scissors', photo: '/images/pages/svc-hair.webp' },
  packages: { icon: 'tag', photo: '/images/pages/svc-packages.webp' },
  grooming: { icon: 'user', photo: '/images/pages/svc-beard.webp' },
  beauty: { icon: 'star', photo: '/images/pages/svc-facial.webp' },
};
const OTHER_LOOK = { icon: 'scissors' as IconName, photo: '/images/pages/svc-colour.webp' };

/** The site menu, for the desktop row and the side menu on phones alike. Services lists the salon's own categories, so it follows Admin → Services. */
export function siteMenu(categories: MenuCategory[]): MenuGroup[] {
  return [
    { id: 'services', label: 'Services', note: 'Every service with its price', photo: '/images/pages/svc-hair.webp', focus: '62% 20%', href: '/services', sections: ['services'], links: [
      ...categories.map((c) => ({ href: `/services?c=${c.slug}`, label: c.name, note: c.note, ...(CATEGORY_LOOK[c.slug] ?? OTHER_LOOK) })),
      { href: '/bridal', label: 'Bride & groom', note: 'Everything for the wedding day', icon: 'calendar', photo: '/images/pages/wedding-hero.webp' },
    ] },
    { id: 'looks', label: 'Lookbook', note: 'Ideas for your next look', photo: '/images/pages/look-colour.webp', focus: '50% 32%', href: '/lookbook', sections: ['looks'], links: [] },
    { id: 'salon', label: 'The salon', note: 'Our story, stylists and reviews', photo: '/images/pages/story-team.webp', focus: '62% 40%', href: '/about', sections: ['about', 'team', 'reviews'], links: [
      { href: '/about', label: 'Our story', note: 'Who we are and how we work', icon: 'home', photo: '/images/pages/story-team.webp' },
      { href: '/stylists', label: 'Our stylists', note: 'Meet the team at both salons', icon: 'people', photo: '/images/visit/free-m.webp' },
      { href: '/reviews', label: 'Reviews', note: 'What guests say, and rate your visit', icon: 'star', photo: '/images/pages/guest-smile.webp' },
    ] },
    { id: 'visit', label: 'Visit', note: 'Both salons, hours and questions', photo: '/images/pages/lapse-10.webp', focus: '68% 40%', href: '/visit', sections: ['how', 'faq', 'visit'], links: [
      { href: '/visit', label: 'Salons and hours', note: 'Maps, phones and opening times', icon: 'pin', photo: '/images/visit/interior.webp' },
      { href: '/visit#how', label: 'How it works', note: 'Book ahead or just walk in', icon: 'clock', photo: '/images/visit/way-walk.webp' },
      { href: '/visit#faq', label: 'Questions', note: 'Parking, deposits, walk-ins and more', icon: 'help', photo: '/images/visit/desk.webp' },
    ] },
  ];
}

/** Is this entry the one the visitor is on? On the homepage it follows the section on screen. */
export function isMenuGroupActive(group: MenuGroup, path: string, section: string) {
  if (path === '/') return group.sections.includes(section);
  return group.href === path || group.links.some((link) => link.href.split('#')[0] === path);
}

/** Where a staff role works from; null for customers. */
export function roleHome(role: string): string | null {
  if (role === 'user') return null;
  return role === 'receptionist' || role === 'webdev' ? '/admin' : role === 'owner' ? '/owner' : '/staff';
}
