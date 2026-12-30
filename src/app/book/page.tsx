import type { Metadata } from 'next';
import { AccountModalsProvider } from '@/components/account/account-modals';
import { NavAuth } from '@/components/site/nav-auth';
import { AuthPopup, SignInButton } from '@/components/auth/auth-popup';
import { SalonStreet } from '@/components/booking/salon-street';
import { BookingBar } from '@/components/booking/booking-bar';
import { BookingScreen } from '@/components/booking/booking-screen';
import { ComingSoon } from '@/components/booking/coming-soon';
import { getPublicSite } from '@/lib/public-site';
import { getSiteSettings } from '@/lib/settings/get';
import { bookingOpen, bookingStopped, customerAccessOpen, signInClosed } from '@/lib/settings/schema';
import { locationDirections, salonLocations } from '@/lib/salon-locations';
import { bookableOnline } from '@/lib/stylist-location';
import { longestSession } from '@/lib/availability';
import { roleHome } from '@/lib/site-navigation';
import { signInPath } from '@/lib/auth/sign-in-path';
import { t } from '@/lib/i18n/translations';

/** Signing in opens over the booking; this is where Google, or a new tab, comes back from. What they chose is kept in this tab. */
const SIGN_IN = signInPath({ next: '/book' });

export const metadata: Metadata = {
  title: 'Book your visit | Vero Salon',
  description: 'Pick your services, a stylist and a time at Vero Salon, Pasyala. No deposit and no account needed.',
  alternates: { canonical: '/book' },
};

/** The booking, on its own full screen. `?services=slug,slug` and `?stylist=slug` open it with those already picked. Styles: booking.css. */
export default async function BookPage({ searchParams }: { searchParams: Promise<{ services?: string | string[]; stylist?: string | string[] }> }) {
  const [{ services: wanted, stylist: who }, { services, categories, stylists, profile, locale, contact, hours, userMetadata }, settings] = await Promise.all([searchParams, getPublicSite(), getSiteSettings()]);
  const slugs = String(wanted ?? '').split(',');
  const pasyala = salonLocations(contact).find((l) => l.onlineBooking)!;
  const salon = { address: t(pasyala.address, locale), phone: pasyala.phone, directions: locationDirections(pasyala) };
  const closed = !bookingOpen(settings); // Admin → Web settings
  const staffHome = profile ? roleHome(profile.role) : null;
  const signIn = !profile && customerAccessOpen(settings) ? SIGN_IN : undefined;
  const account = profile ? <NavAuth profile={profile} userMetadata={userMetadata} locale={locale} />
    : signIn && <SignInButton href={signIn} locale={locale} />;
  return (
    <AccountModalsProvider profile={profile} userMetadata={userMetadata} locale={locale}>
    <AuthPopup signedIn={!!profile} locale={locale} closed={signInClosed(settings, pasyala.phone)}>
    <main className="vbook" id="main-content">
      {staffHome || closed ? (
        <>
          <BookingBar account={account} locale={locale} />
          <div className="vbk-done">
            <ComingSoon locale={locale} salon={salon} message={bookingStopped(settings)} staffHome={staffHome} />
            <SalonStreet />
          </div>
        </>
      ) : (
        <BookingScreen services={services} categories={categories.filter((c) => c.is_active)} stylists={stylists.filter(bookableOnline)} salon={salon} maxMinutes={longestSession(hours)}
          initialServiceIds={services.filter((s) => slugs.includes(s.slug)).map((s) => s.id)}
          initialStylistId={stylists.find((s) => bookableOnline(s) && s.slug === who)?.id}
          prefill={profile ? { name: profile.fullName ?? '', phone: profile.phone ?? '', email: profile.email ?? '' } : null} account={account} signIn={signIn} locale={locale} />
      )}
    </main>
    </AuthPopup>
    </AccountModalsProvider>
  );
}
