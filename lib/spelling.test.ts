import { test } from "node:test";
import assert from "node:assert/strict";

import { fidelLetterFor, spellWord } from "./spelling";
import { VOCABULARY } from "./vocabulary";

test("spells a word into its letters with family and vowel order", () => {
  const letters = spellWord("ሰማይ");
  assert.deepEqual(
    letters.map((l) => [l.char, l.id, l.sound]),
    [
      ["ሰ", "sat-1", "sä"],
      ["ማ", "may-4", "ma"],
      ["ይ", "yaman-6", "yə"],
    ]
  );
});

test("handles letters from look-alike families", () => {
  assert.equal(fidelLetterFor("ሥ")?.id, "sawt-6");
  assert.equal(fidelLetterFor("ስ")?.id, "sat-6");
  assert.equal(fidelLetterFor("ዓ")?.id, "ayn-4");
  assert.equal(fidelLetterFor("ሸ"), undefined, "Amharic-only letter");
  assert.equal(fidelLetterFor("a"), undefined);
});

test("rejects characters outside the classical Fidel", () => {
  assert.throws(() => spellWord("ሸ"), /not a classical Ge'ez letter/);
  assert.throws(() => spellWord("ቤት "), /not a classical Ge'ez letter/);
});

test("every vocabulary word can be spelled out", () => {
  for (const word of VOCABULARY) {
    const letters = spellWord(word.geez);
    assert.equal(letters.map((l) => l.char).join(""), word.geez, word.id);
  }
});
