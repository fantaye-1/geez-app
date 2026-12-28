import { test } from "node:test";
import assert from "node:assert/strict";

import { shouldMoveFocus, type FocusRegion } from "./quizFocus";

const body = { name: "body" };
const answerButton = { name: "answer" };
const soundToggle = { name: "sound toggle" };
const answers: FocusRegion = { contains: (n) => n === answerButton };

test("moves focus when it was dropped to the page body", () => {
  assert.equal(shouldMoveFocus(body, body, answers), true);
});

test("moves focus when nothing is focused", () => {
  assert.equal(shouldMoveFocus(null, body, answers), true);
  assert.equal(shouldMoveFocus(undefined, body, answers), true);
});

test("moves focus when it is still on an answer button", () => {
  assert.equal(shouldMoveFocus(answerButton, body, answers), true);
});

test("leaves focus alone on something the person chose, like the sound toggle", () => {
  assert.equal(shouldMoveFocus(soundToggle, body, answers), false);
  assert.equal(shouldMoveFocus(soundToggle, body, null), false);
});
