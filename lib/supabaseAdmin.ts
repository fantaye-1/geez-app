// Server-only Supabase client using the service role key.
//
// NEVER import this file from a Client Component ("use client") or from
// any code that ends up in the browser bundle — the service role key
// bypasses every Row Level Security policy in the database. It only
// belongs in Route Handlers (app/api/**/route.ts), which run on the
// server.
//
// Needs SUPABASE_SERVICE_ROLE_KEY (no NEXT_PUBLIC_ prefix — that prefix
// is what tells Next.js to ship a variable to the browser, which this
// must never be) and the same NEXT_PUBLIC_SUPABASE_URL already used by
// lib/supabaseClient.ts. Get the key from Supabase → Project Settings →
// API → service_role. Missing either one returns null, same convention
// as lib/supabaseClient.ts, so a route can fail gracefully instead of
// crashing the server.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin: SupabaseClient | null =
  url && serviceRoleKey
    ? createClient(url, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;
