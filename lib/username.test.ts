import { test } from "node:test";
import assert from "node:assert/strict";

import {
  isSyntheticEmail,
  normalizeUsername,
  passwordError,
  syntheticEmail,
  usernameError,
} from "./username";

test("normalizes case and surrounding whitespace", () => {
  assert.equal(normalizeUsername("  Anbesaw  "), "anbesaw");
});

test("accepts a well-formed username", () => {
  assert.equal(usernameError("anbesaw_36"), null);
});

test("rejects a username that's too short, too long, or has bad characters", () => {
  assert.match(usernameError("ab") ?? "", /3-20 characters/);
  assert.match(usernameError("a".repeat(21)) ?? "", /3-20 characters/);
  assert.match(usernameError("Anbesaw!") ?? "", /3-20 characters/);
  assert.match(usernameError("") ?? "", /Pick a username/);
});

test("rejects a password that's too short", () => {
  assert.match(passwordError("short1") ?? "", /8 characters/);
  assert.equal(passwordError("longenough1"), null);
});

test("builds a stable, recognizable synthetic email per username", () => {
  const email = syntheticEmail("Anbesaw");
  assert.equal(email, "anbesaw@users.geez-app.invalid");
  assert.equal(syntheticEmail("anbesaw"), email, "same username, same email");
});

test("recognizes synthetic emails but not real ones", () => {
  assert.equal(isSyntheticEmail(syntheticEmail("anbesaw")), true);
  assert.equal(isSyntheticEmail("ANBESAW@Users.Geez-App.Invalid"), true);
  assert.equal(isSyntheticEmail("anbesaw36@gmail.com"), false);
});
