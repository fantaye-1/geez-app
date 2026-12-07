// Break a Ge'ez word into its Fidel letters, so learners can sound it out
// letter by letter and see which chart cell each letter comes from.

import { FIDEL_LETTERS, type FidelLetter } from "./fidel";

const LETTER_BY_CHAR = new Map<string, FidelLetter>(FIDEL_LETTERS.map((l) => [l.char, l]));

/** The Fidel letter for one character, or undefined if it isn't a classical Ge'ez letter. */
export function fidelLetterFor(char: string): FidelLetter | undefined {
  return LETTER_BY_CHAR.get(char);
}

/**
 * The letters of a word in order. Throws if the word contains anything that
 * isn't a classical Ge'ez letter, so bad data fails loudly in tests.
 */
export function spellWord(word: string): FidelLetter[] {
  return Array.from(word).map((char) => {
    const letter = LETTER_BY_CHAR.get(char);
    if (!letter) {
      throw new Error(`"${char}" in "${word}" is not a classical Ge'ez letter`);
    }
    return letter;
  });
}
