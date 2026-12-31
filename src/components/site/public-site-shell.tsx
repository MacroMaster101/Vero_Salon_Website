import type { ReactNode } from 'react';
import { getPublicSite } from '@/lib/public-site';
import { t } from '@/lib/i18n/translations';
import { BookingProvider } from '@/components/booking/booking-provider';
import { AuthPopup } from '@/components/auth/auth-popup';
import { AccountModalsProvider } from '@/components/account/account-modals';
import { LangToggle } from '@/components/theme/lang-toggle';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { NavAuth } from '@/components/site/nav-auth';
import { BookButton } from '@/components/site/book-button';
import { BrandLink } from '@/components/site/brand-link';
import { HashLanding } from '@/components/site/hash-landing';
import { SiteSurface } from '@/components/site/site-surface';
import { PublicNavigation } from '@/components/site/site-nav';
import { SiteMenu, SiteMenuButton } from '@/components/site/site-menu';
import { WhatsAppFab } from '@/components/home/whatsapp-fab';
import { SalonChoiceProvider } from '@/components/site/salon-choice';
import { locationDirections, salonLocations } from '@/lib/salon-locations';
import { longestSession } from '@/lib/availability';
import { SiteFooter } from '@/components/site/site-footer';
import { avatarSrc } from '@/lib/avatar';
import { getSiteSettings } from '@/lib/settings/get';
import { bookingOpen, signInClosed } from '@/lib/settings/schema';
import { whatsappNumber } from '@/lib/whatsapp';
import { SiteNotice, siteNoticeText } from '@/components/site/site-notice';

export async function PublicSiteShell({ children }: { children: ReactNode }) {
  const { services, categories, profile, locale, contact, userMetadata, hours } = await getPublicSite();
  const settings = await getSiteSettings();
  const enabled = !profile || profile.role === 'user';
  const notice = siteNoticeText(settings);
  // the salon that takes bookings answers them on WhatsApp while the site doesn't
  const bookingNumber = bookingOpen(settings) ? null : whatsappNumber(contact.phonePrimary);
  // Signed-in people of every role get the same account popups on the public
  // pages (profile, booking history, settings); a dashboard is just one item.
  const seed = profile?.email ?? profile?.fullName ?? 'guest';
  const account = profile ? { name: profile.fullName ?? t('Account', locale), avatar: avatarSrc(userMetadata, seed), seed } : null;
  // only categories with something to book, as on the services page
  const menuCategories = categories.filter((c) => c.is_active && services.some((s) => s.category === c.slug)).map((c) => ({ slug: c.slug, name: c.name, note: c.note ?? '' }));
  const dash = !profile || profile.role === 'user' ? null
    : profile.role === 'receptionist' ? { href: '/admin', label: 'Front desk' }
    : profile.role === 'webdev' ? { href: '/admin', label: 'Control room' }
    : profile.role === 'owner' ? { href: '/owner', label: 'My shop' } : { href: '/staff', label: 'My schedule' };
  return (
      <BookingProvider enabled={enabled} paused={bookingNumber ? { number: bookingNumber, locale } : null}>
        <AuthPopup signedIn={!!profile} locale={locale} closed={signInClosed(settings, contact.phonePrimary)}>
        <AccountModalsProvider profile={profile} userMetadata={userMetadata} locale={locale}>
          <SiteSurface>
          <HashLanding />
          <SalonChoiceProvider locale={locale} maxMinutes={longestSession(hours)} salons={salonLocations(contact).map((s) => ({ id: s.id, name: s.name, address: s.address, phone: s.phone, onlineBooking: s.onlineBooking, directions: locationDirections(s) }))}>
            {notice && <SiteNotice text={notice} phone={contact.phonePrimary} locale={locale} />}
            <header className="home-header">
              <div className="home-wrap home-header__inner">
                <BrandLink label={t('Vero Salon home', locale)} />
                <PublicNavigation categories={menuCategories} />
                <div className="home-header__actions">
                  <LangToggle currentLocale={locale} className="home-header__lang" />
                  <ThemeToggle />
                  <NavAuth profile={profile} userMetadata={userMetadata} locale={locale} />
                  <BookButton className="home-header__book">{t('Book now', locale)}</BookButton>
                  <SiteMenuButton locale={locale} />
                </div>
              </div>
            </header>
            <main id="main-content">{children}</main>
            <SiteFooter contact={contact} locale={locale} />
            <WhatsAppFab phone={contact.phonePrimary} locale={locale} />
            <SiteMenu categories={menuCategories} account={account} dash={dash ? { href: dash.href, label: t(dash.label, locale) } : null} phone={contact.phonePrimary} locale={locale} />
          </SalonChoiceProvider>
          </SiteSurface>
        </AccountModalsProvider>
        </AuthPopup>
      </BookingProvider>
  );
}
