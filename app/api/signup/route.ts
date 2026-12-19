// Creates a username+password account without ever sending email.
//
// Why this exists: Supabase's shared test mailer is capped at 2 emails/
// hour with no way to raise that from the dashboard, and the regular
// client-side supabase.auth.signUp() always tries to send a "confirm
// your email" message — even to our made-up @users.geez-app.invalid
// addresses — so it fails the moment that cap is used up (which it
// usually already is). admin.createUser({ email_confirm: true }) skips
// that step entirely: the account is created already confirmed, no
// email attempted. This route is the only server-side code in the app;
// everything else talks to Supabase directly from the browser.
//
// After this returns success, the browser signs in normally with
// supabase.auth.signInWithPassword() (see app/login/page.tsx) — this
// route only creates the account, it doesn't hand back a session.

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { normalizeUsername, passwordError, syntheticEmail, usernameError } from "@/lib/username";

export async function POST(request: Request) {
  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: "Sign-up isn't set up on this server yet (missing SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const { username, password } = (body ?? {}) as { username?: unknown; password?: unknown };
  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const uError = usernameError(username);
  if (uError) return NextResponse.json({ error: uError }, { status: 400 });
  const pError = passwordError(password);
  if (pError) return NextResponse.json({ error: pError }, { status: 400 });

  const normalized = normalizeUsername(username);
  const { error } = await supabaseAdmin.auth.admin.createUser({
    email: syntheticEmail(normalized),
    password,
    email_confirm: true,
    user_metadata: { username: normalized },
  });

  if (error) {
    // Supabase's own wording ("already been registered") leaks the
    // synthetic-email trick, and a duplicate-username insert into
    // profiles (see supabase/fix-004-username-auth.sql) surfaces as a
    // generic "Database error creating new user" — both mean the same
    // thing here, since one username always maps to one email.
    const taken = /already.*registered|database error creating new user/i.test(error.message);
    return NextResponse.json(
      { error: taken ? "That username is taken." : error.message },
      { status: taken ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
