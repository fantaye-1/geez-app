import { test } from "node:test";
import assert from "node:assert/strict";
import { wordMark } from "./wordMark";
import type { SrsState } from "./srs";

const TODAY = "2026-12-13";
const state = (dueDate: string, status: SrsState["status"]): SrsState => ({
  ease: 2.5,
  intervalDays: 3,
  dueDate,
  status,
});

test("a word with no saved state has no mark", () => {
  assert.equal(wordMark(undefined, TODAY), null);
});

test("learning word due later", () => {
  assert.deepEqual(wordMark(state("2026-12-15", "learning"), TODAY), {
    status: "learning",
    due: false,
    label: "Learning",
  });
});

test("mastered word due later", () => {
  assert.deepEqual(wordMark(state("2027-01-02", "mastered"), TODAY), {
    status: "mastered",
    due: false,
    label: "Mastered",
  });
});

test("a word due today is marked due", () => {
  assert.deepEqual(wordMark(state(TODAY, "learning"), TODAY), {
    status: "learning",
    due: true,
    label: "Learning · due",
  });
});

test("an overdue mastered word is still mastered, and due", () => {
  assert.deepEqual(wordMark(state("2026-11-30", "mastered"), TODAY), {
    status: "mastered",
    due: true,
    label: "Mastered · due",
  });
});
