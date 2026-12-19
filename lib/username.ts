// Username + password sign-in helpers.
//
// A username always needs a real email behind it in Supabase Auth. For a
// brand-new account there's no real address yet, so we make up one that
// can never receive mail — see `syntheticEmail`. Someone who already has
// a real email account (e.g. from the older magic-link sign-in) keeps
// using that real address; `email_for_username` (see
// supabase/fix-004-username-auth.sql) is what turns a username back into
// whichever email is actually on file, real or made up.

/** Lowercase letters, digits, underscore; 3-20 chars — matches the
 * database check constraint in fix-004-username-auth.sql. */
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

/** Lowercases and trims, so "Anbesaw " and "anbesaw" are the same account. */
export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Null when valid, else a message to show under the field. */
export function usernameError(raw: string): string | null {
  const username = normalizeUsername(raw);
  if (!username) return "Pick a username.";
  if (!USERNAME_PATTERN.test(username)) {
    return "3-20 characters: lowercase letters, numbers, and underscore only.";
  }
  return null;
}

/** Null when valid, else a message to show under the field. */
export function passwordError(password: string): string | null {
  if (password.length < 8) return "At least 8 characters.";
  return null;
}

const SYNTHETIC_EMAIL_DOMAIN = "users.geez-app.invalid";

/**
 * An address Supabase Auth will accept as an email but nothing can ever
 * deliver to — used so a username+password signup doesn't need a real
 * address or an email confirmation step.
 */
export function syntheticEmail(username: string): string {
  return `${normalizeUsername(username)}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

/** True for an address `syntheticEmail` could have produced. */
export function isSyntheticEmail(email: string): boolean {
  return email.toLowerCase().endsWith(`@${SYNTHETIC_EMAIL_DOMAIN}`);
}
