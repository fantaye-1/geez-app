import assert from "node:assert/strict";
import { test } from "node:test";
import { foldForSearch, searchWords } from "./vocabSearch";
import { VOCABULARY } from "./vocabulary";

const ids = (query: string) => searchWords(query).map((w) => w.id);

test("an empty or blank search returns every word", () => {
  assert.deepEqual(searchWords(""), VOCABULARY);
  assert.deepEqual(searchWords("   "), VOCABULARY);
});

test("finds a word by English meaning, ignoring case and extra spaces", () => {
  assert.deepEqual(ids("  LIGHT "), ["vocab-berhan"]);
  assert.deepEqual(ids("the  lord"), ["vocab-egziabeher"]);
});

test("finds any of a word's meanings, not just the first", () => {
  assert.deepEqual(ids("month"), ["vocab-warh"]);
  assert.deepEqual(ids("wife"), ["vocab-beesit"]);
});

test("English matches from the start of a word, not the middle", () => {
  assert.deepEqual(ids("ear"), ["vocab-medr", "vocab-ezn"]); // earth, ear; not heart
});

test("finds a transliteration typed without special characters", () => {
  assert.deepEqual(ids("egziabeher"), ["vocab-egziabeher"]);
  assert.deepEqual(ids("dahay"), ["vocab-dehay"]);
  assert.deepEqual(ids("hebst"), ["vocab-hebst"]);
});

test("finds a word by its Fidel, whole or partial", () => {
  assert.deepEqual(ids("ብርሃን"), ["vocab-berhan"]);
  assert.deepEqual(ids("ብእሲ"), ["vocab-beesi", "vocab-beesit"]);
});

test("same-sounding Fidel letters find each other", () => {
  assert.deepEqual(ids("ንጉስ"), ["vocab-negus"]); // written ንጉሥ
  assert.deepEqual(ids("ጸሀይ"), ["vocab-dehay"]); // written ፀሐይ
  assert.deepEqual(ids("ዓይን"), ["vocab-ayn"]); // written ዐይን
  assert.deepEqual(ids("አለም"), ["vocab-alam"]); // written ዓለም
});

test("folding keeps different vowel orders apart", () => {
  assert.notEqual(foldForSearch("ሱ"), foldForSearch("ሲ"));
  assert.equal(foldForSearch("ሡ"), "ሱ");
});

test("every word is found by its own spelling, transliteration and full meaning", () => {
  for (const word of VOCABULARY) {
    for (const query of [word.geez, word.translit, word.meaning]) {
      assert.ok(ids(query).includes(word.id), `${query} should find ${word.id}`);
    }
  }
});

test("returns nothing when no word matches", () => {
  assert.deepEqual(ids("zebra"), []);
});
