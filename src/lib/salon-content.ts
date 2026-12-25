/** What guests can count on at Vero (About page and the home "Get to know Vero" section). */
export const STORY_VALUES = [
  { icon: 'people', h: 'We listen first', p: 'Every visit starts with a chat about the look you want.' },
  { icon: 'clock', h: 'Unhurried care', p: 'We take the time to get it right, never rushed.' },
  { icon: 'tag', h: 'Clear prices', p: 'Prices are shown up front and confirmed before we start.' },
] as const;

export const STEPS = [
  { h: 'Book a slot', p: process.env.NEXT_PUBLIC_COMING_SOON === 'true' ? 'Call or message us to arrange your service and time. Walk-ins welcome too.' : 'Pick a service, a stylist and a time online — in under a minute. Walk-ins welcome too.' },
  { h: 'Consultation', p: 'Show a photo or describe the look. We advise what suits your hair, face and budget.' },
  { h: 'Sit back', p: 'A relaxing wash and prep gets you comfortable before your stylist begins.' },
  { h: 'Style & finish', p: 'A final styling, a mirror check from every angle, and you walk out looking your best.' },
];

export const FAQS = [
  { q: 'Do you take walk-ins?', a: 'Yes — walk-ins are always welcome. Booking ahead just guarantees your preferred stylist and time.' },
  { q: 'Is a deposit required to book?', a: process.env.NEXT_PUBLIC_COMING_SOON === 'true' ? 'No deposit is needed. Call or message us to arrange your appointment.' : 'No deposit and no account needed. Just pick a service, a stylist and a time.' },
  { q: 'Where can I park?', a: 'Our Pasyala salon has its own parking space for guests. In Kaleliya there is street parking right by the salon.' },
  { q: 'Do you do bridal and party makeup?', a: 'Yes — we offer full bridal hair and makeup as well as occasion styling. Ask at your consultation.' },
  { q: 'What are your opening hours?', a: 'We are open daily from 10 AM until midnight. See the Visit section for the full week.' },
  { q: 'Which salon can I book online?', a: 'Online booking is for our Pasyala salon, daily 6 AM – 2 PM and 6 PM – midnight. Our Kaleliya salon takes walk-ins during opening hours.' },
];

// Walk-in opening hours, the same at both salons (as on Google): daily
// 10 AM – midnight. Online booking has its own hours, kept in the
// business_hours table (Pasyala only; edited in Admin → Content).
export const OPENING_HOURS = { open_minute: 600, close_minute: 1440 } as const;

export const DAYS = [
  { dow: 1, label: 'Monday' },
  { dow: 2, label: 'Tuesday' },
  { dow: 3, label: 'Wednesday' },
  { dow: 4, label: 'Thursday' },
  { dow: 5, label: 'Friday' },
  { dow: 6, label: 'Saturday' },
  { dow: 0, label: 'Sunday' },
];

