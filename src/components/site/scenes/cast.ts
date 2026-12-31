import { HAIR } from '@/components/ui/drawn-face';
import type { FullGuest, Party } from './drawn-guest';

// Everyone in the scenes above the footer. Nobody is in two scenes, so give a new
// scene its own people. A child's size is about .6, a teenager's .85.

const SKIN = [['#dba885', '#c28e6b'], ['#cf9674', '#b9805f'], ['#c08562', '#a86f4d'], ['#b07750', '#94603f'], ['#9c6644', '#815235']] as const;
const BLACK = '#3f2a25', BROWN = '#5b382c', CHEST = '#74402c', HONEY = '#99603a', GREY = '#b9b2ad', WHITE = '#dcd8d2';
const LIP = '#a3302f';
type More = Partial<FullGuest>;

const person = (tone: 0 | 1 | 2 | 3 | 4, hair: string, front: string, shirt: string, legs: string, more: More = {}): FullGuest =>
  ({ skin: SKIN[tone][0], shade: SKIN[tone][1], hair, front, shirt, legs, shoe: '#efe6da', size: 1, ...more });
/** A woman in a dress; bare legs unless it is long. */
const dress = (tone: 0 | 1 | 2 | 3 | 4, hair: string, back: string, front: string, shirt: string, more: More = {}): FullGuest =>
  person(tone, hair, front, shirt, SKIN[tone][0], { back, lip: LIP, skirt: true, shoe: '#c81e2b', size: .97, ...more });
const saree = (tone: 0 | 1 | 2 | 3 | 4, hair: string, back: string, shirt: string, trim: string, more: More = {}) =>
  dress(tone, hair, back, HAIR.MIDDLE, shirt, { skirt: 'long', wear: 'saree', trim, ...more });
const kid = (w: FullGuest, size = .6): FullGuest => ({ ...w, size });
/** A grown-up with a child's hand in theirs. */
const hand = (big: FullGuest, small: FullGuest): Party => [{ w: big, at: 0, far: 'hold' }, { w: small, at: 100, near: 'reach' }];

/* Home: into the booth messy, out of it fresh */
export const HOME: Party[] = [
  hand(person(3, BROWN, HAIR.QUIFF, '#c81e2b', '#5d7186', { extra: 'beard', wear: 'open' }), kid(dress(3, CHEST, '', HAIR.FRINGE, '#f2b632', { extra: 'ties', back: undefined, lip: undefined }))),
  [{ w: dress(1, CHEST, HAIR.LONG, HAIR.SIDE, '#2f7f79', { extra: 'flower', wear: 'dots', with: 'bag' }), at: 0 }],
  [{ w: person(4, BLACK, HAIR.CURLS, '#5d7186', '#8a6f5a', { extra: 'tash', wear: 'stripes' }), at: 0, far: 'hold' }, { w: kid(person(4, BLACK, HAIR.CROP, '#e8443a', '#6b7f94')), at: 88, near: 'reach' }, { w: saree(2, BROWN, HAIR.BRAIDS, '#e39a2d', '#8f2733'), at: 172 }],
  [{ w: person(2, GREY, HAIR.PARTED, '#fff1e6', '#7b6a5a', { extra: 'tash', wear: 'sarong', trim: '#5d7186', size: .95 }), at: 0 }, { w: saree(1, GREY, HAIR.BUN, '#8f2733', '#e6b85c', { extra: 'glasses', size: .9 }), at: 118 }],
  [{ w: person(0, HONEY, HAIR.SPIKES, '#efe6da', '#6b7f94', { wear: 'stripes', trim: '#e8443a', size: .86 }), at: 0 }],
];

/* Services: who works in each room, who sits there, and who came along */
const staff = (w: FullGuest): FullGuest => ({ ...w, shirt: '#4a4a55', legs: '#3b3b45', skirt: undefined, shoe: '#efe6da', apron: true });
export const ROOMS: Record<'cut' | 'wash' | 'dry' | 'facial' | 'nails', { by: FullGuest; guest: FullGuest; friend: FullGuest }> = {
  cut: { by: staff(person(2, BLACK, HAIR.PARTED, '', '', { extra: 'glasses' })), guest: person(3, BLACK, HAIR.CURLS, '#2f7f79', '#8a6f5a', { size: .74 }), friend: dress(3, BLACK, HAIR.WAVY, HAIR.MIDDLE, '#ef8f86', { wear: 'dots' }) },
  wash: { by: staff(person(1, HONEY, HAIR.FRINGE, '', '', { back: HAIR.PONY, lip: LIP })), guest: person(3, BROWN, HAIR.CROP, '#5d7186', '#5d7186', { extra: 'beard' }), friend: person(0, BROWN, HAIR.SPIKES, '#f2b632', '#5d7186', { size: .62, wear: 'stripes', trim: '#c81e2b' }) },
  dry: { by: staff(person(4, BLACK, HAIR.SPIKES, '', '', { extra: 'beard' })), guest: dress(1, CHEST, HAIR.LONG, HAIR.SIDE, '#6c8f5a'), friend: person(2, BROWN, HAIR.QUIFF, '#e39a2d', '#5d7186', { wear: 'collar', extra: 'tash' }) },
  facial: { by: staff(dress(3, BLACK, HAIR.BUN, HAIR.MIDDLE, '')), guest: dress(2, BLACK, '', HAIR.MIDDLE, '#c84f7a', { back: undefined }), friend: saree(1, GREY, HAIR.BUN, '#8f2733', '#e6b85c', { extra: 'glasses', size: .92 }) },
  nails: { by: staff(dress(0, HONEY, HAIR.BOB, HAIR.FRINGE, '')), guest: dress(4, BLACK, HAIR.BRAIDS, HAIR.MIDDLE, '#f2b632'), friend: dress(2, CHEST, '', HAIR.FRINGE, '#c81e2b', { back: undefined, lip: undefined, extra: 'ties', size: .58 }) },
};

/* The error screens: who mends the sign, holds the torch and brings a new bulb */
export const FIXERS = {
  ladder: staff(person(3, BLACK, HAIR.QUIFF, '', '', { extra: 'beard' })),
  torch: staff(dress(1, CHEST, HAIR.PONY, HAIR.SIDE, '')),
  bulb: staff(person(2, BROWN, HAIR.CURLS, '', '', { extra: 'glasses' })),
};

/* Our stylists: the team, and who is in their chair */
export const TEAM: { stylist: FullGuest; guest: FullGuest; tool: string }[] = [
  { tool: 'scissors', stylist: person(3, BLACK, HAIR.CURLS, '#4a4a55', '', { extra: 'beard' }), guest: dress(0, CHEST, HAIR.WAVY, HAIR.SIDE, '') },
  { tool: 'razor', stylist: dress(2, CHEST, HAIR.BRAIDS, HAIR.MIDDLE, '#4a4a55'), guest: person(1, GREY, HAIR.PARTED, '', '', { extra: 'tash' }) },
  { tool: 'dryer', stylist: person(1, HONEY, HAIR.QUIFF, '#4a4a55', '', { extra: 'tash' }), guest: dress(4, BLACK, HAIR.LONG, HAIR.FRINGE, '') },
  { tool: 'brush', stylist: dress(4, BLACK, HAIR.BUN, HAIR.SIDE, '#4a4a55', { extra: 'glasses' }), guest: person(3, BROWN, HAIR.SPIKES, '', '') },
];

/* Visit: who gets out, and a family from the parking */
export const ARRIVE: Party[] = [
  hand(dress(1, BLACK, HAIR.PONY, HAIR.FRINGE, '#e8443a', { wear: 'stripes' }), kid(person(1, BROWN, HAIR.SPIKES, '#f2b632', '#5d7186'))),
  [{ w: person(2, BROWN, HAIR.SPIKES, '#fff1e6', '#5d7186', { wear: 'collar', trim: '#8f2733', extra: 'beard' }), at: 0 }, { w: dress(3, BLACK, HAIR.BOB, HAIR.FRINGE, '#e39a2d', { wear: 'dots', with: 'bag' }), at: 116 }],
  [{ w: person(4, BLACK, HAIR.PARTED, '#6c8f5a', '#8a6f5a', { wear: 'open' }), at: 0 }],
];
export const PARKED: Party = [{ w: dress(2, '#8f2733', HAIR.VEIL, HAIR.SCARF, '#5d7186', { skirt: 'long', wear: 'dots' }), at: 0, far: 'hold' }, { w: kid(dress(2, CHEST, HAIR.BOB, HAIR.FRINGE, '#ef8f86', { lip: undefined })), at: 90, near: 'reach' }, { w: person(3, BLACK, HAIR.CROP, '#c81e2b', '#6b7f94', { extra: 'tash', wear: 'stripes' }), at: 174 }];

/* Bride and groom, and who walks with them */
export const GROOM = person(3, BLACK, HAIR.QUIFF, '#8f2733', '#efe3d2', { extra: 'beard', shoe: '#b98a45', size: 1.03 });
export const BRIDE = dress(1, BROWN, HAIR.BUN, HAIR.MIDDLE, '#fbf1e4', { skirt: 'long', wear: 'saree', trim: '#e6b85c', size: 1 });
/* the same two, on their way to the salon */
export const BEFORE: Party = [{ w: person(3, BLACK, HAIR.CURLS, '#5d7186', '#4a4a55', { extra: 'beard', wear: 'stripes', size: 1.03 }), at: 0, far: 'hold' }, { w: person(1, BROWN, HAIR.MIDDLE, '#f2b632', '#4f6f9c', { back: HAIR.WAVY, lip: LIP, with: 'bag' }), at: 106 }];
export const DRUMMERS = [person(4, BLACK, HAIR.CROP, '#fff1e6', '#fff1e6', { extra: 'tash', wear: 'sarong', trim: '#fff1e6' }), person(2, BLACK, HAIR.CROP, '#fff1e6', '#fff1e6', { extra: 'beard', wear: 'sarong', trim: '#fff1e6' })];
export const FLOWER_KIDS: Party = [{ w: kid(dress(1, CHEST, HAIR.BRAIDS, HAIR.FRINGE, '#ef8f86', { lip: undefined, wear: 'dots' }), .64), at: 0, near: 'wave' }, { w: kid(person(3, BLACK, HAIR.SPIKES, '#fff1e6', '#8a6f5a', { wear: 'collar', trim: '#8f2733' }), .66), at: 108, far: 'wave' }];
export const FAMILIES: Party[] = [
  [{ w: saree(2, GREY, HAIR.BUN, '#6c8f5a', '#f2d9a0', { size: .92 }), at: 0 }, { w: person(1, GREY, HAIR.CROP, '#5d7186', '#4a4a55', { wear: 'collar', extra: 'glasses', size: .98 }), at: 118, far: 'wave' }],
  [{ w: person(4, WHITE, HAIR.PARTED, '#fff1e6', '#7b6a5a', { wear: 'sarong', trim: '#c9a25a', extra: 'tash', size: .96 }), at: 0 }, { w: saree(3, BLACK, HAIR.PONY, '#c84f7a', '#f2b632'), at: 118, far: 'wave' }],
];

/* Lookbook: out of the book and behind the cameras */
export const MODELS: Party[] = [
  hand(dress(2, CHEST, HAIR.WAVY, HAIR.SIDE, '#c81e2b'), kid(dress(2, CHEST, '', HAIR.FRINGE, '#c81e2b', { back: undefined, extra: 'ties', lip: undefined }))),
  [{ w: person(4, BROWN, HAIR.QUIFF, '#f2b632', '#4f6f9c', { extra: 'beard', wear: 'open', size: 1.04 }), at: 0 }],
  [{ w: person(1, BLACK, HAIR.SPIKES, '#5b5b70', '#5b5b70', { wear: 'open' }), at: 0 }, { w: dress(0, HONEY, HAIR.BOB, HAIR.FRINGE, '#2f9d92', { skirt: 'long' }), at: 120 }],
];
export const CREW: FullGuest[] = [
  person(3, BLACK, HAIR.CROP, '#5d7186', '#8a6f5a', { extra: 'cap' }),
  person(2, BROWN, HAIR.MIDDLE, '#f0dfd0', '#5d7186', { back: HAIR.PONY, lip: LIP, shoe: '#c81e2b' }),
];
/* and everyone making their own pictures and videos */
export const FILMED = { by: staff(person(4, BLACK, HAIR.QUIFF, '', '', { extra: 'beard' })), guest: person(1, HONEY, HAIR.SPIKES, '#2f7f79', '#5d7186'), friend: person(3, BLACK, HAIR.FRINGE, '#f2b632', '#4f6f9c', { wear: 'open' }) };
export const SELFIE = [person(1, BROWN, HAIR.CROP, '#2f7f79', '#8a6f5a', { wear: 'collar', extra: 'tash' }), dress(3, BLACK, HAIR.WAVY, HAIR.FRINGE, '#e39a2d', { wear: 'dots' }), person(2, BLACK, HAIR.SPIKES, '#c81e2b', '#5d7186', { size: .62, wear: 'stripes' })] as const;
export const MIRRORED = dress(2, CHEST, HAIR.LONG, HAIR.SIDE, '#c84f7a', { lip: '#c81e2b' });
export const DANCERS = [dress(0, HONEY, HAIR.PONY, HAIR.FRINGE, '#6c4a7a', { size: .9 }), person(4, BLACK, HAIR.CURLS, '#6c8f5a', '#4f6f9c', { size: .94, wear: 'open', trim: '#fff1e6' })] as const;

/* Our story: five people, each in the four ages of their lives, first with a parent, last with a grandchild */
const HE = (hair: string, front: string, shirt: string, more: More = {}) => person(3, hair, front, shirt, '#5d7186', more);
const SHE = (hair: string, back: string | undefined, front: string, shirt: string, more: More = {}) => dress(1, hair, back!, front, shirt, more);
export const LIVES: [Party, Party, Party, Party][] = [
  [
    hand(saree(3, BLACK, HAIR.BUN, '#c84f7a', '#f2b632', { size: .95 }), HE(BROWN, HAIR.FRINGE, '#e39a2d', { size: .58 })),
    [{ w: HE(BROWN, HAIR.SPIKES, '#e39a2d', { size: .86, wear: 'stripes' }), at: 0 }],
    [{ w: HE(BROWN, HAIR.QUIFF, '#e39a2d', { extra: 'beard', wear: 'open' }), at: 0 }, { w: dress(2, CHEST, HAIR.LONG, HAIR.MIDDLE, '#6c8f5a', { with: 'baby' }), at: 114 }],
    hand(HE(WHITE, HAIR.PARTED, '#e39a2d', { extra: 'tash', wear: 'sarong', trim: '#7b6a5a', size: .94 }), person(3, BLACK, HAIR.CURLS, '#2f7f79', '#8a6f5a', { size: .56 })),
  ],
  [
    hand(person(1, BLACK, HAIR.PARTED, '#5d7186', '#8a6f5a', { extra: 'tash', wear: 'collar' }), SHE(CHEST, undefined, HAIR.FRINGE, '#c81e2b', { extra: 'ties', size: .58, lip: undefined })),
    [{ w: SHE(CHEST, HAIR.PONY, HAIR.FRINGE, '#c81e2b', { size: .84, wear: 'dots', with: 'bag' }), at: 0 }],
    hand(SHE(CHEST, HAIR.LONG, HAIR.SIDE, '#c81e2b', { extra: 'flower' }), dress(1, HONEY, HAIR.BRAIDS, HAIR.FRINGE, '#f2b632', { size: .58, lip: undefined })),
    [{ w: SHE(WHITE, HAIR.BUN, HAIR.MIDDLE, '#c81e2b', { extra: 'glasses', size: .9, skirt: 'long', wear: 'saree', trim: '#f2d9a0' }), at: 0 }, { w: person(2, WHITE, HAIR.CROP, '#5d7186', '#7b6a5a', { size: .96, wear: 'collar' }), at: 116 }],
  ],
  [
    hand(dress(4, BLACK, HAIR.WAVY, HAIR.FRINGE, '#8f2733', { size: .95 }), person(4, BLACK, HAIR.CURLS, '#2f7f79', '#8a6f5a', { size: .56 })),
    [{ w: person(4, BLACK, HAIR.CURLS, '#2f7f79', '#8a6f5a', { size: .87, wear: 'open' }), at: 0 }],
    hand(person(4, BLACK, HAIR.CURLS, '#2f7f79', '#8a6f5a', { extra: 'glasses', wear: 'collar' }), person(4, BLACK, HAIR.CROP, '#f2b632', '#5d7186', { size: .6, wear: 'stripes', trim: '#8f2733' })),
    [{ w: person(4, WHITE, HAIR.CURLS, '#2f7f79', '#8a6f5a', { extra: 'glasses', size: .95 }), at: 0 }, { w: saree(3, GREY, HAIR.BUN, '#e39a2d', '#8f2733', { size: .88 }), at: 116 }],
  ],
  [
    hand(person(2, HONEY, HAIR.CROP, '#6c8f5a', '#5d7186', { extra: 'beard' }), dress(0, HONEY, HAIR.BOB, HAIR.FRINGE, '#4f6f9c', { size: .57, lip: undefined })),
    [{ w: dress(0, HONEY, HAIR.BRAIDS, HAIR.FRINGE, '#4f6f9c', { size: .85, wear: 'collar' }), at: 0 }],
    [{ w: dress(0, HONEY, HAIR.WAVY, HAIR.SIDE, '#4f6f9c', { with: 'baby', trim: '#f6c9bb' }), at: 0 }, { w: person(3, BLACK, HAIR.SPIKES, '#c81e2b', '#8a6f5a', { wear: 'stripes' }), at: 116 }],
    hand(dress(0, GREY, HAIR.BOB, HAIR.SIDE, '#4f6f9c', { size: .92, skirt: 'long', wear: 'dots' }), dress(1, BROWN, HAIR.PONY, HAIR.FRINGE, '#ef8f86', { size: .55, lip: undefined })),
  ],
  [
    hand(dress(2, '#6c4a7a', HAIR.VEIL, HAIR.SCARF, '#8d8478', { skirt: 'long', size: .95 }), person(2, CHEST, HAIR.SPIKES, '#c84f7a', '#4a4a55', { size: .57 })),
    [{ w: person(2, CHEST, HAIR.PARTED, '#c84f7a', '#4a4a55', { size: .85, wear: 'collar' }), at: 0 }],
    [{ w: person(2, CHEST, HAIR.PARTED, '#c84f7a', '#4a4a55', { extra: 'tash' }), at: 0 }, { w: dress(4, BLACK, HAIR.BOB, HAIR.MIDDLE, '#2f9d92', { wear: 'dots', with: 'bag' }), at: 116 }],
    hand(person(2, GREY, HAIR.PARTED, '#c84f7a', '#4a4a55', { extra: 'beard', size: .95 }), person(4, BLACK, HAIR.FRINGE, '#6c8f5a', '#5d7186', { size: .55 })),
  ],
];

/* Privacy: guests with a card for the lockers (the last one of a party carries it), and who shreds the old ones */
export const KEEPERS: Party[] = [
  [{ w: dress(2, BLACK, HAIR.BOB, HAIR.SIDE, '#2f9d92', { wear: 'collar' }), at: 0 }],
  [{ w: kid(person(3, BROWN, HAIR.CROP, '#f2b632', '#5d7186', { wear: 'stripes', trim: '#2f7f79' })), at: 0 }, { w: person(3, BLACK, HAIR.SPIKES, '#8f2733', '#8a6f5a', { extra: 'beard', wear: 'collar' }), at: 96 }],
  [{ w: saree(1, GREY, HAIR.BUN, '#4f6f9c', '#f2d9a0', { size: .93 }), at: 0 }],
  [{ w: dress(4, BLACK, HAIR.PONY, HAIR.FRINGE, '#c84f7a', { wear: 'dots', with: 'bag' }), at: 0 }, { w: person(4, BLACK, HAIR.CROP, '#5d7186', '#4a4a55', { extra: 'glasses', wear: 'open' }), at: 116 }],
  [{ w: person(1, HONEY, HAIR.PARTED, '#e8443a', '#4f6f9c', { extra: 'tash', wear: 'open' }), at: 0 }],
];
export const SHREDS = staff(dress(3, CHEST, HAIR.PONY, HAIR.MIDDLE, '', { extra: 'glasses' }));

/* Terms: who shakes hands at the desk (the last one of a party does), who sits behind it, and who pays */
export const AGREE: Party[] = [
  [{ w: person(3, BLACK, HAIR.CURLS, '#e39a2d', '#4f6f9c', { extra: 'glasses', wear: 'collar' }), at: 0 }],
  [{ w: kid(dress(1, CHEST, '', HAIR.FRINGE, '#c81e2b', { back: undefined, extra: 'ties', lip: undefined })), at: 0 }, { w: saree(1, BLACK, HAIR.WAVY, '#6c8f5a', '#f2b632'), at: 100 }],
  [{ w: person(4, WHITE, HAIR.CROP, '#fff1e6', '#7b6a5a', { extra: 'tash', wear: 'sarong', trim: '#8f2733', size: .97 }), at: 0 }],
];
export const DESK = staff(dress(2, BLACK, HAIR.LONG, HAIR.MIDDLE, ''));
export const PAYS = { gives: person(2, BROWN, HAIR.QUIFF, '#2f7f79', '#5d7186', { wear: 'stripes' }), takes: staff(person(1, HONEY, HAIR.CROP, '', '', { extra: 'beard' })) };
