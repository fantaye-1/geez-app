// Search the vocabulary by Ge'ez spelling, transliteration or English meaning.
//
// Learners rarely have ə, ḥ or ʾ on their keyboard, and letters that sound the
// same today (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) are easy to mix up, so both sides are
// simplified before comparing. This only affects matching: the word cards
// always show the correct spelling.

import { VOCABULARY, type VocabWord } from "./vocabulary";

/** First letter of each look-alike family → first letter of the family it's matched as. */
const SAME_SOUND: [from: string, to: string][] = [
  ["ሐ", "ሀ"],
  ["ኀ", "ሀ"],
  ["ሠ", "ሰ"],
  ["ዐ", "አ"],
  ["ፀ", "ጸ"],
];

/** Vowel orders per family in Unicode, starting at the 1st-order letter. */
const ORDERS = 7;

const FOLDED_LETTER = new Map<string, string>();
for (const [from, to] of SAME_SOUND) {
  for (let i = 0; i < ORDERS; i++) {
    FOLDED_LETTER.set(
      String.fromCodePoint(from.codePointAt(0)! + i),
      String.fromCodePoint(to.codePointAt(0)! + i)
    );
  }
}
// In these two families the 1st and 4th orders are also said alike (ዐይን / ዓይን).
const FIRST_TO_FOURTH = new Map([
  ["ሀ", "ሃ"],
  ["አ", "ኣ"],
]);

/** Simplify text for matching: "Bərhan" → "berhan", "ʾab" → "ab", "ሠላም" → "ሰላም". */
export function foldForSearch(text: string): string {
  const plain = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // dots, umlauts and accents
    .replace(/[əǝ]/g, "e") // two look-alike characters; the second is lowercase Ǝ
    .replace(/[ʾʿ'’‘`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(plain, (char) => {
    const folded = FOLDED_LETTER.get(char) ?? char;
    return FIRST_TO_FOURTH.get(folded) ?? folded;
  }).join("");
}

/** True if `query` begins a word of `text`, so "ear" finds "ear" and "earth" but not "heart". */
function startsAnyWord(text: string, query: string): boolean {
  return ` ${text}`.includes(` ${query}`);
}

/** The words matching a search, in their usual order. An empty search matches every word. */
export function searchWords(query: string, words: VocabWord[] = VOCABULARY): VocabWord[] {
  const q = foldForSearch(query);
  if (!q) return words;
  return words.filter(
    (word) =>
      foldForSearch(word.geez).includes(q) ||
      startsAnyWord(foldForSearch(word.translit), q) ||
      startsAnyWord(foldForSearch(word.meaning), q)
  );
}
