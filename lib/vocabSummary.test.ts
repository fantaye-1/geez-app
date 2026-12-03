import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeVocabulary } from "./progressSummary";
import type { SrsState } from "./srs";
import { VOCAB_THEMES, VOCABULARY, type VocabWord } from "./vocabulary";

const TODAY = "2026-12-03";
const THEMES = VOCAB_THEMES.map((t) => t.id);
const state = (dueDate: string, status: SrsState["status"] = "learning"): SrsState => ({
  ease: 2.5,
  intervalDays: 1,
  dueDate,
  status,
});

const WORDS: VocabWord[] = [
  { id: "w1", geez: "x", translit: "x", meaning: "x", theme: "scripture" },
  { id: "w2", geez: "x", translit: "x", meaning: "x", theme: "scripture" },
  { id: "w3", geez: "x", translit: "x", meaning: "x", theme: "everyday" },
  { id: "w4", geez: "x", translit: "x", meaning: "x", theme: "everyday" },
];

test("no progress: every real word not started, themes in the given order", () => {
  const s = summarizeVocabulary(VOCABULARY, THEMES, new Map(), TODAY);
  assert.equal(s.total, VOCABULARY.length);
  assert.equal(s.notStarted, VOCABULARY.length);
  assert.equal(s.learning + s.mastered + s.dueToday + s.dueThisWeek, 0);
  assert.deepEqual(
    s.themes.map((t) => t.theme),
    THEMES
  );
  assert.equal(
    s.themes.reduce((n, t) => n + t.total, 0),
    VOCABULARY.length
  );
});

test("counts learning, mastered and due buckets per theme", () => {
  const p = new Map<string, SrsState>([
    ["w1", state("2026-12-01")], // overdue → due today
    ["w2", state("2026-12-10", "mastered")], // day 7 → this week
    ["w3", state("2026-12-11", "mastered")], // day 8 → later
    ["fidel-hoy-1", state(TODAY)], // not a word → ignored
  ]);
  const s = summarizeVocabulary(WORDS, THEMES, p, TODAY);
  assert.equal(s.total, 4);
  assert.equal(s.learning, 1);
  assert.equal(s.mastered, 2);
  assert.equal(s.notStarted, 1);
  assert.equal(s.dueToday, 1);
  assert.equal(s.dueThisWeek, 1);
  assert.equal(s.percentMastered, 50);

  const scripture = s.themes.find((t) => t.theme === "scripture")!;
  const everyday = s.themes.find((t) => t.theme === "everyday")!;
  assert.deepEqual([scripture.total, scripture.mastered, scripture.due], [2, 1, 1]);
  assert.deepEqual([everyday.total, everyday.mastered, everyday.due], [2, 1, 0]);
});

test("empty word list gives 0 %", () => {
  const s = summarizeVocabulary([], THEMES, new Map(), TODAY);
  assert.equal(s.percentMastered, 0);
  assert.equal(s.total, 0);
});
