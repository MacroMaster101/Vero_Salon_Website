import type { SVGProps } from 'react';

const PATHS: Record<string, React.ReactNode> = {
  arrowLeft: <path d="M19 12H5M12 19l-7-7 7-7" />,
  eye: (<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>),
  eyeOff: (<><path d="M9.9 4.2A11 11 0 0 1 12 4c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2M6.6 6.6A18 18 0 0 0 2 12s3.5 7 10 7a11 11 0 0 0 4-.7" /><path d="m4 4 16 16" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>),
  calendar: (<><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>),
  cog: (<><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>),
  logout: <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  grid: (<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>),
  people: (<><circle cx="9" cy="8" r="3.5" /><path d="M2 21c0-3.5 3-5.5 7-5.5s7 2 7 5.5" /><path d="M17 8a3 3 0 1 0 0-5M22 21c0-2.5-1.3-4.2-3.5-5" /></>),
  man: (<><circle cx="12" cy="8.5" r="4.7" /><path d="M7.4 7.6c3 .5 5.5-.3 6.9-2.2.4 1.1 1.1 1.8 2.2 2.2M4 21.5c0-3.8 3.5-5.5 8-5.5s8 1.7 8 5.5" /></>),
  woman: (<><path d="M6.5 14.5V8.5a5.5 5.5 0 0 1 11 0v6M9.3 9c2.1 0 3.7-.8 4.5-2.3.2 1 .5 1.7.9 2.3v.8a2.7 2.7 0 0 1-5.4 0ZM4 21.5c0-2.9 2-4.7 5-5.3M20 21.5c0-2.9-2-4.7-5-5.3" /></>),
  child: (<><circle cx="12" cy="13" r="8.3" /><path d="M9 15.5c1.6 1.9 4.4 1.9 6 0M9 11.5h.01M15 11.5h.01M12 4.7c0-1.6 1-2.7 2.6-2.7" /></>),
  sort: <path d="M7 4v16M7 20l-3.5-3.5M7 20l3.5-3.5M17 20V4M17 4l-3.5 3.5M17 4l3.5 3.5" />,
  rows: <path d="M8.5 6H21M8.5 12H21M8.5 18H21M3.5 6h.01M3.5 12h.01M3.5 18h.01" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>),
  lock: (<><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>),
  scissors: (<><path d="M6 3v12M18 9v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 9a6 6 0 0 0 6 6" /></>),
  more: (<><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="18" x2="20" y2="18" /></>),
  cash: <><rect x="2" y="6" width="20" height="12" rx="2.5" /><circle cx="12" cy="12" r="2.8" /><path d="M6 12h.01M18 12h.01" /></>,
  phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />,
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  check: <path d="M20 6 9 17l-5-5" />,
  tag: (<><path d="M20.59 13.41 12 22l-9-9V3h10l7.59 7.59a2 2 0 0 1 0 2.82Z" /><circle cx="7.5" cy="7.5" r="1.5" /></>),
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.8A8.4 8.4 0 1 1 21 11.5Z" />,
  xmark: <path d="M18 6 6 18M6 6l12 12" />,
  pin: (<><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="10" r="2.5" /></>),
  panel: (<><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M9 4v16" /></>),
  chevron: <path d="m9 6 6 6-6 6" />,
  external: (<><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>),
  home: (<><path d="m3 11 9-7 9 7" /><path d="M5 10v10h14V10" /></>),
  snip: (<><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" /></>),
  flag: <path d="M5 21V4h13l-2.6 4.6L18 13H5" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  image: (<><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="m21 15-4.5-4.5L6 21" /></>),
  shield: (<><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>),
  ban: (<><circle cx="12" cy="12" r="9" /><path d="m5.7 5.7 12.6 12.6" /></>),
  moon: <path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7Z" />,
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  pen: (<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" /></>),
  help: (<><circle cx="12" cy="12" r="9" /><path d="M9.4 9.2a2.7 2.7 0 1 1 3.9 2.9c-.8.4-1.3 1-1.3 1.9M12 17h.01" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (<><path d="M3 6h18" /><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></>),
  sync: (<><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16" /><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8" /><path d="M21 3v5h-5M3 21v-5h5" /></>),
  comb: <path d="M3 5h18v5H3zM5 10v9M9 10v7M13 10v7M17 10v7M21 10v0M19 10v9" />,
  razor: (<><path d="M2 7h12.5a3.5 3.5 0 0 1 3.5 3.5V13H6a4 4 0 0 1-4-4V7Z" /><path d="m18 11 3.5 9" /></>),
  drop: <path d="M12 3s6.5 6.6 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3Z" />,
  brush: <path d="M9.5 12.5 18 4a1.9 1.9 0 0 1 2.7 2.7l-8.5 8.5M9.5 12.5a3.6 3.6 0 0 0-4 3.6c0 1.9-1 3-2.5 3.4 3.5 1.6 9 .9 9.2-3.2.1-2-1-3.4-2.7-3.8Z" />,
  flower: (<><circle cx="12" cy="12" r="2.4" /><path d="M9.8 10.9a3.4 3.4 0 1 1 4.4 0M13.1 9.8a3.4 3.4 0 1 1 0 4.4M14.2 13.1a3.4 3.4 0 1 1-4.4 0M10.9 14.2a3.4 3.4 0 1 1 0-4.4" /></>),
  heart: <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7 7-7Z" />,
  crown: <path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7Z" />,
  grip: <path d="M9 5.5h.01M15 5.5h.01M9 12h.01M15 12h.01M9 18.5h.01M15 18.5h.01" strokeWidth={2.8} />,
  laptop: (<><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 20h20" /></>),
  mobile: (<><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18h2" /></>),
  download: (<><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M4 20h16" /></>),
  link: (<><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.600" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.200a4.5 4.5 0 0 0 6.400 6.400L12 18.400" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  inbox: (<><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1Z" /></>),
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 16, className, ...props }: { name: IconName; size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={`${size / 16}rem`} height={`${size / 16}rem`} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      className={className} style={{ flex: 'none', display: 'inline-block' }} aria-hidden="true" {...props}>
      {PATHS[name]}
    </svg>
  );
}
