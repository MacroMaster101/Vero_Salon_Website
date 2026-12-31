// The account emails. Supabase sends these, not the site: `npm run emails` writes them
// to supabase/templates/, and from there they are pasted into Supabase (see README).
// {{ .Email }} and the others are filled in, and escaped, by Supabase.
import { button, code, emailPage, small, text, warning } from './email-layout';

/** Every link goes through /auth/confirm, so it works on any device. */
const confirm = (type: string, next: string) =>
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}&next=${next}`;
const NOT_YOU = warning(`<b>Wasn't you?</b> Choose a new password now, then email us.`)
  + button('{{ .SiteURL }}/forgot-password', 'Reset my password');

export type AuthEmail = { file: string; subject: string; html: string };
const email = (file: string, subject: string, title: string, preview: string, body: string): AuthEmail =>
  ({ file, subject, html: emailPage({ title, preview, body }) });

export const AUTH_EMAILS: AuthEmail[] = [
  email('confirm-sign-up', 'Confirm your email for Vero Salon', 'Confirm your email',
    'One tap and your Vero Salon account is ready.',
    text('Thanks for making an account. Press the button and you can book and manage your visits online.')
    + button(confirm('signup', '/'), 'Confirm my email')
    + small("If you didn't make an account, ignore this email.")),

  email('invite-user', "You're invited to join the Vero Salon team", 'Welcome to the team',
    'Accept your invitation and choose a password.',
    text("You're invited to join Vero Salon online, where you can see your appointments and manage your schedule.")
    + button(confirm('invite', '/reset-password'), 'Accept invitation')
    + small("If you weren't expecting this, ignore this email.")),

  email('magic-link-or-otp', 'Your Vero Salon sign-in link', 'Sign in to Vero Salon',
    'Your one-time sign-in link.',
    text('Use this button to sign in as <b>{{ .Email }}</b>.')
    + button(confirm('email', '/'), 'Sign in')
    + small("If you didn't ask for this, ignore this email.")),

  // With both addresses asked to agree, the old and the new one get this same email.
  email('change-email-address', 'Confirm the new email for your Vero Salon account', 'Confirm your new email',
    'Agree to the new email address for your account.',
    text('Your new email will be <b>{{ .NewEmail }}</b>. To keep your account safe, confirm it from both your old and your new inbox.')
    + button(confirm('email_change', '/'), 'Confirm the change')
    + small("If you didn't ask for this, ignore this email and nothing changes.")),

  email('reset-password', 'Reset your Vero Salon password', 'Reset your password',
    'Choose a new password for your account.',
    text('Forgot your password? Press the button to choose a new one for <b>{{ .Email }}</b>.')
    + button(confirm('recovery', '/reset-password'), 'Choose a new password')
    + small("If you didn't ask for this, ignore this email and nothing changes.")),

  email('reauthentication', 'Your Vero Salon security code', "Check that it's you",
    'Your security code.',
    text('Enter this code on the Vero Salon website to continue.')
    + code('{{ .Token }}')
    + small('Never share this code with anyone, not even us.')),

  email('password-changed', 'Your Vero Salon password was changed', 'Your password was changed',
    "Wasn't you? Open this email.",
    text('If this was you, there is nothing to do.') + NOT_YOU),

  email('email-address-changed', 'Your Vero Salon email was changed', 'Your email was changed',
    "Wasn't you? Open this email.",
    text('It is now <b>{{ .Email }}</b>. If this was you, there is nothing to do.')
    + warning(`<b>Wasn't you?</b> Email us right away and we'll help you get your account back.`)),

  email('sign-in-method-linked', 'A new way to sign in was added to your Vero Salon account', 'A new way to sign in was added',
    "Wasn't you? Open this email.",
    text('You can now sign in with <b style="text-transform:capitalize">{{ .Provider }}</b>. If this was you, there is nothing to do.') + NOT_YOU),

  email('sign-in-method-removed', 'A way to sign in was removed from your Vero Salon account', 'A way to sign in was removed',
    "Wasn't you? Open this email.",
    text('<b style="text-transform:capitalize">{{ .Provider }}</b> can no longer be used to sign in. If this was you, there is nothing to do.') + NOT_YOU),

  // The site has no phone sign-in or second step yet. These are ready for when it does.
  email('phone-number-changed', 'Your Vero Salon phone number was changed', 'Your phone number was changed',
    "Wasn't you? Open this email.",
    text('It is now <b>{{ .Phone }}</b>. If this was you, there is nothing to do.') + NOT_YOU),

  email('mfa-method-added', 'Extra sign-in security was added to your Vero Salon account', 'Extra sign-in security was added',
    "Wasn't you? Open this email.",
    text('You will be asked for a second step when you sign in. If this was you, there is nothing to do.') + NOT_YOU),

  email('mfa-method-removed', 'Extra sign-in security was removed from your Vero Salon account', 'Extra sign-in security was removed',
    "Wasn't you? Open this email.",
    text('That second step is no longer needed when you sign in. If this was you, there is nothing to do.') + NOT_YOU),
];
