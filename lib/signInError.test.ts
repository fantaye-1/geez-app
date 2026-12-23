import { test } from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

import {
  CONNECTION_PROBLEM,
  TOO_MANY_ATTEMPTS,
  WRONG_CREDENTIALS,
  signInErrorMessage,
} from "./signInError";

/** The error the real supabase-js client gives for a canned server reply. */
async function errorFor(reply: () => Promise<Response>) {
  const client = createClient("http://supabase.test", "anon-key", {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: reply },
  });
  const { error } = await client.auth.signInWithPassword({
    email: "anbesaw@users.geez-app.invalid",
    password: "longenough1",
  });
  assert.ok(error);
  return error;
}

const json = (status: number, body: object) => async () =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

test("a wrong password is reported as wrong credentials", async () => {
  const error = await errorFor(
    json(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" })
  );
  assert.equal(signInErrorMessage(error), WRONG_CREDENTIALS);
});

test("being offline is not reported as a wrong password", async () => {
  const error = await errorFor(async () => {
    throw new TypeError("Failed to fetch");
  });
  assert.equal(signInErrorMessage(error), CONNECTION_PROBLEM);
});

test("a server outage is not reported as a wrong password", async () => {
  assert.equal(signInErrorMessage(await errorFor(json(500, { msg: "oops" }))), CONNECTION_PROBLEM);
  assert.equal(signInErrorMessage(await errorFor(json(503, { msg: "oops" }))), CONNECTION_PROBLEM);
});

test("rate limiting says to wait", async () => {
  const error = await errorFor(
    json(429, { error_code: "over_request_rate_limit", msg: "Request rate limit reached" })
  );
  assert.equal(signInErrorMessage(error), TOO_MANY_ATTEMPTS);
});

test("any other refusal keeps Supabase's own message", () => {
  assert.equal(
    signInErrorMessage({ message: "User is banned", status: 400, code: "user_banned" }),
    "User is banned"
  );
});
