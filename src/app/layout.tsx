import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import { geist, manrope, sinhala } from '@/lib/fonts';
import { env } from '@/lib/env';
import { LocaleProvider } from '@/lib/i18n/locale-context';
import { SplashIntro } from '@/components/site/splash';
import { ViewAsBar } from '@/components/dev/view-as-bar';
import './globals.css';
import './redesign.css';
import './salon-pages.css';
import './home-refresh.css';
import './motion.css';
import './standalone-pages.css';
import './responsive.css';
import './type-scale.css';
import './section-polish.css';
import './fx.css';
import './header-float.css';
import './not-found.css';
import './layout-width.css';
import './theme-fixes.css';
import './services-menu.css';
import './home-sections.css';
import './hero-fade.css';
import './motion-kit.css';
import './story-section.css';
import './visit-steps.css';
import './lookbook-section.css';
import './team-section.css';
import './reviews-section.css';
import './faq-section.css';
import './visit-section.css';
import './footer.css';
import './splash.css';
import './skeleton.css';
import './nav.css';
import './pages.css';
import './story-page.css';
import './team-page.css';
import './reviews-page.css';
import './visit-page.css';
import './legal-pages.css';
import './footer-scenes.css';
import './price-list.css';
import './salon-choice.css';
import './look-wall.css';
import './auth.css';
import './account.css';
import './booking.css';
import './off-time.css';
import './salon-street.css';
import './booking-phone.css';
import './booking-ticket.css';
import './salon-corner.css';
import './category-scenes.css';
import './tablet.css';
import './big-screens.css';

// Runs before paint to set data-theme and avoid a flash (vero-theme key).
const themeScript = `(function(){try{var t=localStorage.getItem('vero-theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

// Also before paint: the home splash is for opening the site or refreshing at the top.
// A refresh further down, Back/Forward or a link to a section goes straight to the page.
const splashScript = `(function(){try{var n=performance.getEntriesByType('navigation')[0],k=n&&n.type,y=+sessionStorage.getItem('vero-y')||0;if(location.hash||/[?&]account=/.test(location.search)||k==='back_forward'||(k==='reload'&&y>innerHeight/2)){document.documentElement.setAttribute('data-splash','off');}addEventListener('pagehide',function(){try{sessionStorage.setItem('vero-y',scrollY);}catch(e){}});}catch(e){}})();`;

// What Google and link previews show. Every page has its own title and description; these are the home page's.
const TITLE = 'Vero Salon | Hair & Beauty Salon in Pasyala & Kaleliya';
const DESCRIPTION =
  'Haircuts, colour, beard, bridal and beauty for women, men and children. Walk in daily from 10 AM to midnight, or book your Pasyala visit online.';

// Structured data helps Google understand the app is a salon booking service.
// URLs come from env.siteUrl (same source as metadataBase) — hardcoding the
// domain here silently desyncs the entity URL from the domain actually serving
// the page, which defeats the Google branding verification this block is for.
const SALON = {
  '@type': ['HairSalon', 'BeautySalon'],
  name: 'Vero Salon',
  description:
    'Vero Salon is an online appointment-booking application for a unisex hair and beauty salon in Pasyala, Sri Lanka. ' +
    'Users may sign in with Google to book services, manage upcoming appointments and view past bookings.',
  url: env.siteUrl,
  logo: `${env.siteUrl}/logo.png`,
  image: `${env.siteUrl}/images/auth/login-day.webp`,
  telephone: '+94773699620',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Attanagalla Road',
    addressLocality: 'Pasyala',
    addressCountry: 'LK',
  },
  openingHours: 'Mo-Su 10:00-24:00',
  currenciesAccepted: 'LKR',
  priceRange: '$$',
  potentialAction: {
    '@type': 'ReserveAction',
    target: `${env.siteUrl}/book`,
    'result': { '@type': 'Reservation', name: 'Hair & Beauty Appointment' },
  },
};
// WebSite: the name Google shows above a result, in place of the bare address.
const STRUCTURED_DATA = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [{ '@type': 'WebSite', name: 'Vero Salon', alternateName: ['Vero Salon Pasyala', 'verosalon.lk'], url: `${env.siteUrl.replace(/\/$/, '')}/` }, SALON],
});

// metadataBase lets Next resolve the auto-detected opengraph-image to an
// absolute URL; openGraph/twitter give links a branded preview card.
export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Vero Salon', 'hair salon Pasyala', 'hair salon Kaleliya', 'beauty salon Sri Lanka',
    'online booking', 'hair appointment', 'colour balayage', 'beard grooming',
    'bridal makeup Sri Lanka', 'salon near me', 'book hair appointment',
  ],
  applicationName: 'Vero Salon',
  icons: {
    icon: '/icon.png',
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
  openGraph: { // title and description: each page's own
    siteName: 'Vero Salon',
    locale: 'en_LK',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const locale = cookieStore.get('locale')?.value === 'si' ? 'si' : 'en';

  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* A plain script, not next/script: that one waits for Next's own code, after the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript + splashScript }} />
        {/* Schema.org structured data — tells Google this is a salon booking application */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }}
        />
      </head>
      <body className={`${geist.variable} ${manrope.variable} ${sinhala.variable}`}>
        <SplashIntro />
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
        <ViewAsBar />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
