// Question builder for the vocabulary practice quiz.
// Pure functions (randomness is injectable) so the logic can be tested
// without a browser.

import { shuffle, type Rng } from "./fidelQuiz";
import { isDue, type SrsState } from "./srs";
import { VOCAB_THEMES, VOCABULARY, type VocabTheme, type VocabWord } from "./vocabulary";

export type VocabDirection = "word-to-meaning" | "meaning-to-word";

/** Practice every theme, or only one */
export type VocabThemeFilter = VocabTheme | "all";

export const VOCAB_QUESTIONS_PER_ROUND = 10;
export const VOCAB_CHOICES_PER_QUESTION = 4;

export type VocabQuestion = {
  answer: VocabWord;
  /** Up to 4 words including the answer, already shuffled */
  choices: VocabWord[];
};

/**
 * Wrong choices for `answer`: words from the same theme first (they're
 * closer in meaning, so the learner has to read the word), then any others.
 */
export function vocabDistractors(
  answer: VocabWord,
  words: VocabWord[] = VOCABULARY,
  rng: Rng = Math.random,
  count: number = VOCAB_CHOICES_PER_QUESTION - 1
): VocabWord[] {
  const others = words.filter((w) => w.id !== answer.id);
  const sameTheme = shuffle(others.filter((w) => w.theme === answer.theme), rng);
  const otherTheme = shuffle(others.filter((w) => w.theme !== answer.theme), rng);
  return [...sameTheme, ...otherTheme].slice(0, count);
}

/** A round of up to `count` distinct words, each with shuffled choices. */
export function buildVocabRound(
  words: VocabWord[] = VOCABULARY,
  rng: Rng = Math.random,
  count: number = VOCAB_QUESTIONS_PER_ROUND
): VocabQuestion[] {
  return buildVocabRoundFromPool(words, words, rng, count);
}

/**
 * A round that asks only the words due for review. Wrong choices still
 * come from the whole word list, so a review of one or two words keeps
 * its full four choices.
 */
export function buildVocabReviewRound(
  due: VocabWord[],
  words: VocabWord[] = VOCABULARY,
  rng: Rng = Math.random,
  count: number = VOCAB_QUESTIONS_PER_ROUND
): VocabQuestion[] {
  return buildVocabRoundFromPool(due, words, rng, count);
}

/** The words from `words` in the chosen theme ("all" keeps every word). */
export function filterByTheme(words: VocabWord[], theme: VocabThemeFilter): VocabWord[] {
  return theme === "all" ? words : words.filter((w) => w.theme === theme);
}

/**
 * The theme named by a `?theme=` link (e.g. /learn/vocabulary/practice?theme=body).
 * Anything missing or unknown means "all", so an old or mistyped link still works.
 */
export function themeFromParam(
  value: string | null | undefined,
  themes: readonly VocabTheme[] = VOCAB_THEMES.map((t) => t.id)
): VocabThemeFilter {
  const v = value?.trim().toLowerCase();
  return themes.find((t) => t === v) ?? "all";
}

/** Link to the practice quiz with one theme already picked. */
export function practiceHref(theme: VocabThemeFilter): string {
  const base = "/learn/vocabulary/practice";
  return theme === "all" ? base : `${base}?theme=${encodeURIComponent(theme)}`;
}

/**
 * A round that asks only words from one theme. Wrong choices come from the
 * whole list (same theme first), so a small theme still has four choices.
 */
export function buildVocabThemeRound(
  theme: VocabThemeFilter,
  words: VocabWord[] = VOCABULARY,
  rng: Rng = Math.random,
  count: number = VOCAB_QUESTIONS_PER_ROUND
): VocabQuestion[] {
  return buildVocabRoundFromPool(filterByTheme(words, theme), words, rng, count);
}

/**
 * A round that asks again every word missed in the last round, each once
 * (not capped at the round size). Wrong choices come from the whole list.
 */
export function buildVocabRetryRound(
  missed: VocabWord[],
  words: VocabWord[] = VOCABULARY,
  rng: Rng = Math.random
): VocabQuestion[] {
  const unique = missed.filter((w, i) => missed.findIndex((m) => m.id === w.id) === i);
  return buildVocabRoundFromPool(unique, words, rng, unique.length);
}

function buildVocabRoundFromPool(
  pool: VocabWord[],
  words: VocabWord[],
  rng: Rng,
  count: number
): VocabQuestion[] {
  return shuffle(pool, rng)
    .slice(0, count)
    .map((answer) => ({
      answer,
      choices: shuffle([answer, ...vocabDistractors(answer, words, rng)], rng),
    }));
}

/**
 * Words with saved progress that are due on `today` (YYYY-MM-DD), in word
 * list order. Saved ids no longer in the list are ignored.
 */
export function dueWords(
  progress: ReadonlyMap<string, SrsState>,
  today: string,
  words: VocabWord[] = VOCABULARY
): VocabWord[] {
  return words.filter((w) => {
    const s = progress.get(w.id);
    return !!s && isDue(s, today);
  });
}
