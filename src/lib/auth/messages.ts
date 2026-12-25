// Supabase auth errors in plain words. The text is a translation key: show it
// with t(). Unknown codes fall back to a general message, never the raw error.
const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email or password is wrong. Try again, or reset your password.',
  email_not_confirmed: 'Please confirm your email first. Open the link we sent you.',
  user_already_exists: 'This email already has an account. Sign in instead.',
  email_exists: 'This email already has an account. Sign in instead.',
  email_address_invalid: 'That email does not look right. Check it and try again.',
  validation_failed: 'That email does not look right. Check it and try again.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes, then try again.',
  over_email_send_rate_limit: 'Too many tries. Wait a few minutes, then try again.',
  weak_password: 'That password is too easy to guess. Try a different one.',
  same_password: 'That is your current password. Choose a new one.',
  user_banned: 'This account is blocked. Please call the salon.',
  signup_disabled: 'New sign-ups are paused right now. Please call us to book.',
};

export function authErrorMessage(error: { code?: string }): string {
  return (error.code && MESSAGES[error.code]) || 'Something went wrong. Please try again.';
}
