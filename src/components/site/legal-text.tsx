import type { ReactNode } from 'react';
import type { IconName } from '@/components/ui/icon';

/* The words of the two legal pages, shown on the pages themselves and in the sign-up
   pop-up. Change the date with the words. English is the version that applies; only
   titles and headings are translated. */
type Line = ReactNode | { /** the point's own title */ name: string; text: ReactNode };
export type LegalText = { href: string; title: string; updated: string; parts: { id: string; icon: IconName; heading: string; lines: Line[] }[] };
export const isPoint = (line: Line): line is { name: string; text: ReactNode } => !!line && typeof line === 'object' && 'name' in line;

export const PRIVACY: LegalText = {
  href: '/privacy', title: 'Privacy Policy', updated: '30 December 2026',
  parts: [
    {
      id: 'who', icon: 'home', heading: 'Who we are', lines: [
        <>Vero Salon (&ldquo;we&rdquo;) runs two salons in Sri Lanka, in Pasyala and Kaleliya, and this website. We decide how the details you give us are used.</>,
        <>This policy covers this website, online bookings and accounts.</>,
      ],
    },
    {
      id: 'collect', icon: 'user', heading: 'What we collect', lines: [
        { name: 'When you book', text: <>Your name, mobile number, email (optional), the services, time and stylist you choose, and any notes you add.</> },
        { name: 'When you create an account', text: <>Your name, mobile number and email. If you sign in with Google, we get your name, email and profile picture from Google, and save your mobile number when you first book. Passwords are stored securely (hashed) by our authentication provider; we never see your plain password.</> },
        { name: 'If you add a profile picture', text: <>The picture you upload or choose.</> },
        { name: 'When you write a review', text: <>Your name, rating and words, and a scrambled form of your internet address that we use to stop spam. If you are signed in, your profile picture shows beside it.</> },
        { name: 'When you sign in', text: <>The time, and the kind of browser and device, so that you can see where your account is open.</> },
      ],
    },
    {
      id: 'why', icon: 'calendar', heading: 'Why we collect it', lines: [
        { name: 'For your visit', text: <>To schedule and confirm your appointments, contact you about your booking, and keep an appointment history for your account.</> },
        { name: 'For everyone', text: <>To show approved reviews on this website, and to keep accounts and the website safe from misuse.</> },
      ],
    },
    {
      id: 'storage', icon: 'lock', heading: 'Where it’s stored', lines: [
        { name: 'The place', text: <>In our Supabase database (hosted infrastructure), on servers outside Sri Lanka, in Sydney, Australia.</> },
        { name: 'Who can see it', text: <>Access is restricted. You see only your own bookings and profile. Salon staff see only their assigned appointments. Administrators manage the salon.</> },
      ],
    },
    {
      id: 'sharing', icon: 'people', heading: 'Who we share it with', lines: [
        <>We do not sell your data or use advertising trackers. We share it only with the services that run this website, for the purposes below, or when the law requires it.</>,
        { name: 'Google', text: <>If you choose to sign in with Google (for authentication). The maps on our pages also come from Google, which can see that your browser loaded them.</> },
        { name: 'Resend', text: <>To send booking and account emails.</> },
        { name: 'WhatsApp (Meta)', text: <>To alert our own team about a booking, and when you choose to message us there.</> },
        { name: 'Vercel', text: <>Hosts this website and gives us anonymous, cookie-free visit counts and page-speed measurements. It does not identify you or follow you across other sites.</> },
      ],
    },
    {
      id: 'retention', icon: 'clock', heading: 'How long we keep it', lines: [
        { name: 'Bookings', text: <>Once a month, bookings older than <strong>24 months</strong> are anonymized automatically (personal details removed, the appointment record kept without identifying you).</> },
        { name: 'Your account', text: <>Your account details stay until you delete your account or ask us to.</> },
      ],
    },
    {
      id: 'cookies', icon: 'laptop', heading: 'Cookies and your device', lines: [
        { name: 'Cookies', text: <>We use only the cookies this website needs: one to remember your language, and, if you sign in, the ones that keep you signed in. There are no advertising cookies.</> },
        { name: 'On your own device', text: <>Your browser also keeps a few things on your own device: light or dark mode, the salon you picked, how you like lists shown, a booking you have started, and the bookings you made there as a guest. Clearing this website&rsquo;s data in your browser removes them.</> },
      ],
    },
    {
      id: 'deletion', icon: 'trash', heading: 'Your choices and deleting your data', lines: [
        { name: 'See or correct', text: <>Sign in and open your profile and bookings, or ask us what we hold about you and we will correct anything that is wrong.</> },
        { name: 'Delete it yourself', text: <>Sign in, open Settings in your account, and use &ldquo;Delete my account &amp; data&rdquo;. Your account is removed, your coming visits are cancelled and your bookings are anonymized immediately. A review you wrote while signed in stays, without your name or picture.</> },
        { name: 'Or ask us', text: <>Contact the salon and we&rsquo;ll delete your data for you.</> },
      ],
    },
    {
      id: 'children', icon: 'child', heading: 'Children', lines: [
        <>Children are welcome at the salon. A parent or guardian should make the booking and give their own contact details, not the child&rsquo;s.</>,
      ],
    },
    {
      id: 'changes', icon: 'sync', heading: 'Changes to this policy', lines: [
        <>We may update this policy from time to time; the &ldquo;last updated&rdquo; date shown above is the current version.</>,
      ],
    },
  ],
};

export const TERMS: LegalText = {
  href: '/terms', title: 'Terms of Service', updated: '30 December 2026',
  parts: [
    {
      id: 'about', icon: 'home', heading: 'About these terms', lines: [
        <>These terms are between you and Vero Salon (&ldquo;we&rdquo;), with salons in Pasyala and Kaleliya, Sri Lanka. They apply when you book with us or use this website.</>,
        <>By booking or creating an account you agree to them. How we handle your details is in our Privacy Policy.</>,
      ],
    },
    {
      id: 'booking', icon: 'calendar', heading: 'Booking & cancellation', lines: [
        { name: 'How to book', text: <>You can book online by choosing a service, a stylist (or &ldquo;no preference&rdquo;) and a time. <strong>Walk-ins are always welcome</strong> too.</> },
        { name: 'Which salon', text: <>Online booking is for our <strong>Pasyala</strong> salon. Kaleliya is walk-in only.</> },
        { name: 'Nothing up front', text: <>No deposit and no account are required to book.</> },
        { name: 'Changing or cancelling', text: <>Please let us know in advance if you need to cancel or reschedule, so we can offer the slot to someone else.</> },
        { name: 'Missed visits', text: <>Repeated no-shows may affect your ability to book ahead; we may contact you to confirm future bookings.</> },
        { name: 'How long it takes', text: <>Times shown are guidelines — a service may run slightly over depending on your hair and the look you want.</> },
        { name: 'Children', text: <>A parent or guardian should book for a child.</> },
      ],
    },
    {
      id: 'payment', icon: 'cash', heading: 'Payment', lines: [
        { name: 'How you pay', text: <>Payment is made <strong>in person at the salon</strong> (cash or bank transfer). We do not take payment online.</> },
        { name: 'Currency', text: <>All prices are in <strong>Sri Lankan Rupees (LKR)</strong>.</> },
        { name: 'Your final price', text: <>Prices shown are starting prices. The <strong>final quote is confirmed at your consultation</strong>, as the work needed varies by hair length, condition and the result you&rsquo;re after.</> },
      ],
    },
    {
      id: 'accounts', icon: 'user', heading: 'Your account & conduct', lines: [
        { name: 'Keep it safe', text: <>You are responsible for the activity on your account and for keeping your login details secure.</> },
        { name: 'Correct details', text: <>Please provide accurate booking details (name and a reachable mobile number) so we can confirm your appointment.</> },
        { name: 'Fair use', text: <>Don&rsquo;t use the site to submit false bookings, abuse staff, or interfere with the service. We may refuse or cancel bookings that are abusive, fraudulent, or disruptive.</> },
        { name: 'Leaving', text: <>You can delete your account at any time in its settings.</> },
      ],
    },
    {
      id: 'reviews', icon: 'star', heading: 'Reviews', lines: [
        { name: 'Honest words', text: <>Reviews should be honest and about your own visit. We read each one before it appears, and may leave out or remove any that are abusive, false or not about the salon.</> },
        { name: 'Where it shows', text: <>By sending a review you let us show it on this website, with the name you gave.</> },
      ],
    },
    {
      id: 'content', icon: 'image', heading: 'This website', lines: [
        { name: 'Our work', text: <>The name, logo, photos, drawings and text here belong to Vero Salon or are used with permission. Please ask before using them elsewhere.</> },
        { name: 'If something is wrong', text: <>We try to keep the website correct and working, but it may be unavailable at times. If something here is wrong, what we confirm with you directly applies.</> },
      ],
    },
    {
      id: 'liability', icon: 'shield', heading: 'Service, liability & changes', lines: [
        { name: 'Your result', text: <>We take care with every service, but results can vary between individuals and depend on your hair&rsquo;s condition and history. We&rsquo;ll always advise honestly at your consultation about what is achievable.</> },
        { name: 'Before a treatment', text: <>Please tell your stylist about allergies, sensitivities, or previous treatments before any colour or chemical service.</> },
        { name: 'Our responsibility', text: <>To the extent permitted by law, Vero Salon is not liable for indirect or incidental losses arising from use of the website.</> },
        { name: 'Changes', text: <>We may update these terms from time to time; the &ldquo;last updated&rdquo; date shown above is the current version.</> },
        { name: 'The law', text: <>These terms are governed by the laws of <strong>Sri Lanka</strong>.</> },
      ],
    },
  ],
};
