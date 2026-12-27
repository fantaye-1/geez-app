import { test } from "node:test";
import assert from "node:assert/strict";

import type { Rng } from "./fidelQuiz";
import { VOCAB_THEMES, VOCABULARY, type VocabWord } from "./vocabulary";
import {
  VOCAB_CHOICES_PER_QUESTION,
  VOCAB_QUESTIONS_PER_ROUND,
  buildVocabRetryRound,
  buildVocabReviewRound,
  buildVocabRound,
  buildVocabThemeRound,
  dueWords,
  filterByTheme,
  practiceHref,
  themeFromParam,
  vocabDistractors,
} from "./vocabQuiz";
import type { SrsState } from "./srs";

/** Small seeded PRNG (mulberry32) so failures are reproducible. */
function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);

test("a round asks each word at most once", () => {
  for (const seed of SEEDS) {
    const round = buildVocabRound(VOCABULARY, seeded(seed));
    assert.equal(round.length, Math.min(VOCAB_QUESTIONS_PER_ROUND, VOCABULARY.length));
    const ids = round.map((q) => q.answer.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test("every question has 4 distinct choices including the answer", () => {
  for (const seed of SEEDS) {
    for (const q of buildVocabRound(VOCABULARY, seeded(seed))) {
      assert.equal(q.choices.length, VOCAB_CHOICES_PER_QUESTION);
      const ids = q.choices.map((c) => c.id);
      assert.equal(new Set(ids).size, ids.length, `duplicate choice for ${q.answer.id}`);
      assert.ok(ids.includes(q.answer.id), `answer missing for ${q.answer.id}`);
    }
  }
});

test("choices have distinct meanings and spellings, so only one is right", () => {
  for (const seed of SEEDS) {
    for (const q of buildVocabRound(VOCABULARY, seeded(seed))) {
      const meanings = q.choices.map((c) => c.meaning);
      const spellings = q.choices.map((c) => c.geez);
      assert.equal(new Set(meanings).size, meanings.length);
      assert.equal(new Set(spellings).size, spellings.length);
    }
  }
});

test("distractors prefer words from the same theme", () => {
  for (const seed of SEEDS) {
    for (const answer of VOCABULARY) {
      const sameThemeCount = VOCABULARY.filter(
        (w) => w.theme === answer.theme && w.id !== answer.id
      ).length;
      const wrong = vocabDistractors(answer, VOCABULARY, seeded(seed));
      const expectedSame = Math.min(sameThemeCount, VOCAB_CHOICES_PER_QUESTION - 1);
      const actualSame = wrong.filter((w) => w.theme === answer.theme).length;
      assert.equal(actualSame, expectedSame, answer.id);
      assert.ok(!wrong.some((w) => w.id === answer.id));
    }
  }
});

test("small word lists give a shorter round and fewer choices", () => {
  const few: VocabWord[] = VOCABULARY.slice(0, 3);
  const round = buildVocabRound(few, seeded(1));
  assert.equal(round.length, 3);
  for (const q of round) assert.equal(q.choices.length, 3);
  assert.deepEqual(buildVocabRound([], seeded(1)), []);
});

test("a round can be shorter than the default", () => {
  assert.equal(buildVocabRound(VOCABULARY, seeded(7), 4).length, 4);
});

const state = (dueDate: string): SrsState => ({
  ease: 2.5,
  intervalDays: 3,
  dueDate,
  status: "learning",
});

test("dueWords returns saved words due today or earlier, in list order", () => {
  const [a, b, c, d] = VOCABULARY;
  const progress = new Map<string, SrsState>([
    [c.id, state("2026-12-01")], // overdue
    [a.id, state("2026-12-04")], // due today
    [b.id, state("2026-12-05")], // not due yet
    ["vocab-removed-word", state("2026-12-01")], // no longer in the list
  ]);
  assert.deepEqual(
    dueWords(progress, "2026-12-04").map((w) => w.id),
    [a.id, c.id]
  );
  assert.ok(!dueWords(progress, "2026-12-04").includes(d));
  assert.deepEqual(dueWords(new Map(), "2026-12-04"), []);
});

test("a review round asks only due words, each once", () => {
  const due = VOCABULARY.slice(0, 5);
  for (const seed of SEEDS) {
    const round = buildVocabReviewRound(due, VOCABULARY, seeded(seed));
    assert.equal(round.length, due.length);
    const ids = round.map((q) => q.answer.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.ok(due.some((w) => w.id === id));
  }
});

test("a review round of one word still has 4 choices from the whole list", () => {
  const [only] = VOCABULARY;
  for (const seed of SEEDS) {
    const [q, ...rest] = buildVocabReviewRound([only], VOCABULARY, seeded(seed));
    assert.equal(rest.length, 0);
    assert.equal(q.answer.id, only.id);
    assert.equal(q.choices.length, VOCAB_CHOICES_PER_QUESTION);
    assert.ok(q.choices.some((c) => c.id === only.id));
  }
});

test("a review round is capped at the round size", () => {
  const round = buildVocabReviewRound(VOCABULARY, VOCABULARY, seeded(3));
  assert.equal(round.length, Math.min(VOCAB_QUESTIONS_PER_ROUND, VOCABULARY.length));
  assert.deepEqual(buildVocabReviewRound([], VOCABULARY, seeded(3)), []);
});

test("filterByTheme keeps every word for 'all' and only that theme otherwise", () => {
  assert.deepEqual(filterByTheme(VOCABULARY, "all"), VOCABULARY);
  for (const theme of VOCAB_THEMES.map((t) => t.id)) {
    const words = filterByTheme(VOCABULARY, theme);
    assert.ok(words.length > 0, `no ${theme} words`);
    assert.ok(words.every((w) => w.theme === theme));
    assert.equal(words.length, VOCABULARY.filter((w) => w.theme === theme).length);
  }
});

test("a theme round asks only that theme's words, with 4 choices each", () => {
  for (const theme of VOCAB_THEMES.map((t) => t.id)) {
    const inTheme = VOCABULARY.filter((w) => w.theme === theme);
    for (const seed of SEEDS) {
      const round = buildVocabThemeRound(theme, VOCABULARY, seeded(seed));
      assert.equal(round.length, Math.min(VOCAB_QUESTIONS_PER_ROUND, inTheme.length));
      const ids = round.map((q) => q.answer.id);
      assert.equal(new Set(ids).size, ids.length);
      for (const q of round) {
        assert.equal(q.answer.theme, theme);
        assert.equal(q.choices.length, VOCAB_CHOICES_PER_QUESTION);
        assert.ok(q.choices.some((c) => c.id === q.answer.id));
      }
    }
  }
});

test("a tiny theme still gets 4 choices from the rest of the list", () => {
  const words: VocabWord[] = [
    { id: "a", geez: "ሀ", translit: "hä", meaning: "a", theme: "scripture" },
    { id: "b", geez: "ለ", translit: "lä", meaning: "b", theme: "everyday" },
    { id: "c", geez: "ሐ", translit: "ḥä", meaning: "c", theme: "everyday" },
    { id: "d", geez: "መ", translit: "mä", meaning: "d", theme: "everyday" },
  ];
  const round = buildVocabThemeRound("scripture", words, seeded(7));
  assert.equal(round.length, 1);
  assert.equal(round[0].answer.id, "a");
  assert.equal(round[0].choices.length, 4);
});

test("a retry round asks every missed word exactly once, with 4 choices", () => {
  const missed = [VOCABULARY[0], VOCABULARY[3], VOCABULARY[0], VOCABULARY[7]];
  for (const seed of SEEDS) {
    const round = buildVocabRetryRound(missed, VOCABULARY, seeded(seed));
    const ids = round.map((q) => q.answer.id).sort();
    assert.deepEqual(ids, [VOCABULARY[0].id, VOCABULARY[3].id, VOCABULARY[7].id].sort());
    for (const q of round) {
      assert.equal(q.choices.length, VOCAB_CHOICES_PER_QUESTION);
      assert.ok(q.choices.some((c) => c.id === q.answer.id));
      assert.equal(new Set(q.choices.map((c) => c.id)).size, q.choices.length);
    }
  }
});

test("a retry round is not capped at the round size", () => {
  const missed = VOCABULARY.slice(0, VOCAB_QUESTIONS_PER_ROUND + 2);
  const round = buildVocabRetryRound(missed, VOCABULARY, seeded(1));
  assert.equal(round.length, missed.length);
});

test("a retry round with nothing missed is empty", () => {
  assert.deepEqual(buildVocabRetryRound([], VOCABULARY, seeded(1)), []);
});

test("themeFromParam: known theme ids pick that theme", () => {
  for (const t of VOCAB_THEMES) assert.equal(themeFromParam(t.id), t.id);
  assert.equal(themeFromParam(" Body "), "body");
});

test("themeFromParam: missing or unknown values mean all themes", () => {
  assert.equal(themeFromParam(null), "all");
  assert.equal(themeFromParam(undefined), "all");
  assert.equal(themeFromParam(""), "all");
  assert.equal(themeFromParam("all"), "all");
  assert.equal(themeFromParam("animals"), "all");
  assert.equal(themeFromParam("toString"), "all");
});

test("practiceHref round-trips through themeFromParam", () => {
  assert.equal(practiceHref("all"), "/learn/vocabulary/practice");
  for (const t of VOCAB_THEMES) {
    const href = practiceHref(t.id);
    const param = new URL(href, "https://example.com").searchParams.get("theme");
    assert.equal(themeFromParam(param), t.id);
  }
});
