// Turns a failed username + password sign-in into a message the learner can
// act on. Being offline or rate-limited is not a wrong password, and saying
// it is sends people off to make a second account.

export const WRONG_CREDENTIALS = "Incorrect username or password.";
export const CONNECTION_PROBLEM =
  "Couldn't reach the server. Check your connection and try again.";
export const TOO_MANY_ATTEMPTS = "Too many attempts. Wait a minute and try again.";

/** The parts of a Supabase AuthError this needs. */
export type SignInFailure = { message: string; status?: number; code?: string };

export function signInErrorMessage(error: SignInFailure): string {
  if (error.status === 429) return TOO_MANY_ATTEMPTS;
  // supabase-js reports a request that never got an answer as status 0.
  if (error.status === 0 || (error.status ?? 0) >= 500) return CONNECTION_PROBLEM;
  if (
    error.code === "invalid_credentials" ||
    /invalid login credentials/i.test(error.message)
  ) {
    return WRONG_CREDENTIALS;
  }
  return error.message || "Couldn't sign in. Try again.";
}
