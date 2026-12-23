"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";
import { displayName } from "@/lib/authUser";
import { CONNECTION_PROBLEM, signInErrorMessage } from "@/lib/signInError";
import { useUser } from "@/lib/useUser";
import {
  normalizeUsername,
  passwordError,
  syntheticEmail,
  usernameError,
} from "@/lib/username";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "redirecting" }
  | { kind: "sent"; email: string }
  | { kind: "error"; message: string };

type UsernameStatus =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "error"; message: string };

export default function LoginPage() {
  const { user, loading } = useUser();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [showEmailLink, setShowEmailLink] = useState(false);

  // If Google sign-in fails (or is cancelled), Supabase sends the visitor
  // back with ?error_description=… (or #error_description=…). Show it.
  useEffect(() => {
    const message = oauthErrorFromUrl(window.location);
    if (message) setStatus({ kind: "error", message });
  }, []);

  async function signInWithGoogle() {
    if (!supabase) return;
    setStatus({ kind: "redirecting" });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      // Same rule as the email link: this URL must be listed in
      // Supabase → Authentication → URL Configuration.
      options: { redirectTo: `${window.location.origin}/` },
    });
    // On success the browser is already leaving for Google.
    if (error) setStatus({ kind: "error", message: error.message });
  }

  async function sendLink(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const address = email.trim();
    setStatus({ kind: "sending" });
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      // Bring them back to the home page; supabase-js picks the session
      // out of the link automatically. This URL must be listed in
      // Supabase → Authentication → URL Configuration.
      options: { emailRedirectTo: `${window.location.origin}/` },
    });
    setStatus(
      error
        ? { kind: "error", message: error.message }
        : { kind: "sent", email: address }
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl text-ink">Sign in</h1>
      <p className="mt-2 text-ink/80">
        Sign in to save your progress. The lessons work without an account too.
      </p>

      <div className="mt-8 rounded-lg border border-border bg-card p-6">
        {!supabase ? (
          <p className="text-ink/80">
            Sign-in isn&apos;t set up on this copy of the app yet. Add your
            Supabase keys to <code className="font-mono text-sm">.env.local</code>{" "}
            (see <code className="font-mono text-sm">.env.example</code>).
          </p>
        ) : loading ? (
          <p className="text-ink/60">Checking…</p>
        ) : user ? (
          <SignedIn userId={user.id} name={displayName(user)} />
        ) : status.kind === "sent" ? (
          <div className="space-y-3" role="status">
            <p className="font-display text-xl text-ink">Check your email</p>
            <p className="text-ink/80">
              We sent a sign-in link to <strong>{status.email}</strong>. Open it on
              this device to finish signing in.
            </p>
            <button
              type="button"
              onClick={() => setStatus({ kind: "idle" })}
              className="text-sm text-rubric underline"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <UsernamePasswordForm
              onStart={() => setStatus({ kind: "idle" })}
              onError={(message) => setStatus({ kind: "error", message })}
            />

            {isGoogleSignInEnabled && (
              <>
                <p className="text-center font-mono text-xs uppercase tracking-wide text-ink/60">
                  or
                </p>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={status.kind === "redirecting" || status.kind === "sending"}
                  className="w-full rounded-md border border-border bg-parchment px-5 py-2.5 font-display text-ink hover:border-gold disabled:opacity-60"
                >
                  {status.kind === "redirecting"
                    ? "Opening Google…"
                    : "Continue with Google"}
                </button>
              </>
            )}

            {status.kind === "error" && (
              <p className="text-sm text-rubric" role="alert">
                {status.message}
              </p>
            )}

            {!showEmailLink ? (
              <button
                type="button"
                onClick={() => setShowEmailLink(true)}
                className="text-xs text-ink/60 underline"
              >
                Use an email link instead
              </button>
            ) : (
              <form onSubmit={sendLink} className="space-y-4 border-t border-border pt-4">
                <label className="block">
                  <span className="font-mono text-xs uppercase tracking-wide text-ink/60">
                    Email
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-md border border-border bg-parchment px-3 py-2 text-ink focus:border-gold focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={status.kind === "sending" || status.kind === "redirecting"}
                  className="w-full rounded-md bg-rubric px-5 py-2.5 font-display text-parchment hover:bg-rubric/90 disabled:opacity-60"
                >
                  {status.kind === "sending" ? "Sending…" : "Email me a sign-in link"}
                </button>
                <p className="text-xs text-ink/60">
                  No password needed. New here? The same link creates your account.
                </p>
              </form>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

/** Username + password sign-in/sign-up — no email involved at all. */
function UsernamePasswordForm({
  onStart,
  onError,
}: {
  /** A new attempt began, or the form switched modes: clear the old error */
  onStart: () => void;
  onError: (message: string) => void;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [working, setWorking] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setFieldError(null);
    onStart();

    const uError = usernameError(username);
    if (uError) return setFieldError(uError);
    if (mode === "signup") {
      const pError = passwordError(password);
      if (pError) return setFieldError(pError);
    }

    setWorking(true);
    try {
      const message = await attempt(supabase, normalizeUsername(username));
      if (message) onError(message);
    } catch {
      // fetch() throws when there's no connection. Without this the button
      // stayed on "Working…" until the page was reloaded.
      onError(CONNECTION_PROBLEM);
    } finally {
      setWorking(false);
    }
  }

  /** Sign up and/or sign in. Returns a message to show, or null if it worked. */
  async function attempt(client: SupabaseClient, normalized: string): Promise<string | null> {
    if (mode === "signup") {
      // Goes through our own /api/signup route (service-role admin
      // create), not supabase.auth.signUp() directly — see that route
      // for why: the regular signup call always tries to send a
      // confirmation email, which fails once Supabase's 2-per-hour test
      // mailer cap is used up (it usually already is).
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: normalized, password }),
      });
      const body: { error?: string } = await res.json().catch(() => ({}));
      if (!res.ok) return body.error ?? "Couldn't create that account.";
      // Account exists and is already confirmed — sign in for real.
      const { error } = await client.auth.signInWithPassword({
        email: syntheticEmail(normalized),
        password,
      });
      return error ? signInErrorMessage(error) : null;
    }

    const { data: foundEmail, error: lookupError, status } = await client.rpc(
      "email_for_username",
      { p_username: normalized }
    );
    if (lookupError) return signInErrorMessage({ message: lookupError.message, status });
    if (!foundEmail) return "No account with that username.";
    const { error } = await client.auth.signInWithPassword({
      email: foundEmail,
      password,
    });
    return error ? signInErrorMessage(error) : null;
  }

  function switchMode(next: "signin" | "signup") {
    setMode(next);
    setFieldError(null);
    onStart();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex gap-4 font-mono text-xs uppercase tracking-wide">
        <button
          type="button"
          onClick={() => switchMode("signin")}
          disabled={working}
          aria-pressed={mode === "signin"}
          className={mode === "signin" ? "text-rubric underline underline-offset-4" : "text-ink/60"}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          disabled={working}
          aria-pressed={mode === "signup"}
          className={mode === "signup" ? "text-rubric underline underline-offset-4" : "text-ink/60"}
        >
          Create account
        </button>
      </div>
      <label className="block">
        <span className="font-mono text-xs uppercase tracking-wide text-ink/60">
          Username
        </span>
        <input
          type="text"
          required
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="anbesaw"
          className="mt-1 w-full rounded-md border border-border bg-parchment px-3 py-2 text-ink focus:border-gold focus:outline-none"
        />
      </label>
      <label className="block">
        <span className="font-mono text-xs uppercase tracking-wide text-ink/60">
          Password
        </span>
        <input
          type="password"
          required
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
          className="mt-1 w-full rounded-md border border-border bg-parchment px-3 py-2 text-ink focus:border-gold focus:outline-none"
        />
      </label>
      {fieldError && (
        <p className="text-sm text-rubric" role="alert">
          {fieldError}
        </p>
      )}
      <button
        type="submit"
        disabled={working}
        className="w-full rounded-md bg-rubric px-5 py-2.5 font-display text-parchment hover:bg-rubric/90 disabled:opacity-60"
      >
        {working
          ? "Working…"
          : mode === "signup"
            ? "Create account"
            : "Sign in"}
      </button>
    </form>
  );
}

/**
 * Shown once already signed in. Lets anyone who doesn't yet have a
 * username (e.g. an older magic-link account) claim one and set a
 * password, so they can use username sign-in next time too.
 */
function SignedIn({ userId, name }: { userId: string; name: string }) {
  const [checked, setChecked] = useState(false);
  const [hasUsername, setHasUsername] = useState(true); // assume yes until checked
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<UsernameStatus>({ kind: "idle" });
  const [done, setDone] = useState(false);

  useEffect(() => {
    let active = true;
    if (!supabase) return;
    supabase
      .from("profiles")
      .select("username")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        // Couldn't check? Don't ask someone who may already have a username
        // to set one: the form below would also replace their password.
        if (!active || error) return;
        setHasUsername(Boolean(data?.username));
        setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const uError = usernameError(username);
    if (uError) return setStatus({ kind: "error", message: uError });
    const pError = passwordError(password);
    if (pError) return setStatus({ kind: "error", message: pError });

    setStatus({ kind: "working" });
    const normalized = normalizeUsername(username);

    const { error: passwordUpdateError } = await supabase.auth.updateUser({ password });
    if (passwordUpdateError) {
      return setStatus({ kind: "error", message: passwordUpdateError.message });
    }

    const { error: usernameUpdateError } = await supabase
      .from("profiles")
      .update({ username: normalized })
      .eq("id", userId);
    if (usernameUpdateError) {
      const message = /duplicate|unique/i.test(usernameUpdateError.message)
        ? "That username is taken."
        : usernameUpdateError.message;
      return setStatus({ kind: "error", message });
    }

    setDone(true);
    setStatus({ kind: "idle" });
  }

  return (
    <div className="space-y-4">
      <p className="text-ink">
        You&apos;re signed in as <strong>{name}</strong>.
      </p>
      <Link
        href="/learn/script"
        className="inline-block rounded-md bg-rubric px-5 py-2.5 font-display text-parchment hover:bg-rubric/90"
      >
        Go to the Fidel
      </Link>

      {checked && !hasUsername && !done && (
        <form onSubmit={submit} className="space-y-4 border-t border-border pt-4">
          <p className="text-sm text-ink/80">
            Set a username and password so you can sign in without email next
            time.
          </p>
          <label className="block">
            <span className="font-mono text-xs uppercase tracking-wide text-ink/60">
              Username
            </span>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="anbesaw"
              className="mt-1 w-full rounded-md border border-border bg-parchment px-3 py-2 text-ink focus:border-gold focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="font-mono text-xs uppercase tracking-wide text-ink/60">
              Password
            </span>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1 w-full rounded-md border border-border bg-parchment px-3 py-2 text-ink focus:border-gold focus:outline-none"
            />
          </label>
          {status.kind === "error" && (
            <p className="text-sm text-rubric" role="alert">
              {status.message}
            </p>
          )}
          <button
            type="submit"
            disabled={status.kind === "working"}
            className="w-full rounded-md border border-border bg-parchment px-5 py-2.5 font-display text-ink hover:border-gold disabled:opacity-60"
          >
            {status.kind === "working" ? "Saving…" : "Set username and password"}
          </button>
        </form>
      )}
      {done && (
        <p className="text-sm text-ink/80" role="status">
          Saved — you can sign in with that username next time.
        </p>
      )}
    </div>
  );
}

/**
 * Google sign-in stays hidden until the Google provider is switched on in
 * Supabase (see README) and NEXT_PUBLIC_GOOGLE_SIGNIN=true is set. Without
 * the provider, the button would only lead to a Supabase error page.
 */
const isGoogleSignInEnabled = process.env.NEXT_PUBLIC_GOOGLE_SIGNIN === "true";

/** The error Supabase put in the redirect URL after a failed OAuth sign-in. */
function oauthErrorFromUrl(location: Location): string | null {
  for (const part of [location.search, location.hash.replace(/^#/, "?")]) {
    const params = new URLSearchParams(part);
    const message = params.get("error_description") ?? params.get("error");
    if (message) return message;
  }
  return null;
}
