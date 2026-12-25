// Vocabulary (ቃል): core Ge'ez words, added in small, checked batches.
//
// Transliteration follows the same scheme as the Fidel chart (lib/fidel.ts):
// ä for the 1st order, ə for the 6th, ḥ / ś / ʾ for the distinct letters.
// Gemination isn't written in the script, so it's shown in the
// transliteration only where it's standard (ləbb).
//
// Only add a word when you're sure of its spelling and meaning in Ge'ez
// (not only in Amharic). Ids are stable: they become progress content ids.

export type VocabTheme = "scripture" | "everyday" | "body" | "nature" | "animals";

export type VocabWord = {
  /** Stable id, used as the progress-table content_id, e.g. "vocab-qal" */
  id: string;
  /** The word in Fidel */
  geez: string;
  /** Transliteration */
  translit: string;
  /** English meaning(s), most common first */
  meaning: string;
  theme: VocabTheme;
};

export const VOCAB_THEMES: { id: VocabTheme; title: string; ethiopic: string }[] = [
  { id: "scripture", title: "Creation and scripture", ethiopic: "ሰማይ ወምድር" },
  { id: "everyday", title: "Everyday words", ethiopic: "ቤት" },
  { id: "body", title: "The body", ethiopic: "ሥጋ" },
  { id: "nature", title: "Nature", ethiopic: "እሳት ወማይ" },
  { id: "animals", title: "Animals", ethiopic: "አንበሳ" },
];

/** Batch 1: ten very common words (the first five open Genesis 1). */
export const VOCABULARY: VocabWord[] = [
  { id: "vocab-egziabeher", geez: "እግዚአብሔር", translit: "ʾƎgziʾabəḥer", meaning: "God, the Lord", theme: "scripture" },
  { id: "vocab-samay", geez: "ሰማይ", translit: "sämay", meaning: "heaven, sky", theme: "scripture" },
  { id: "vocab-medr", geez: "ምድር", translit: "mədr", meaning: "earth, land", theme: "scripture" },
  { id: "vocab-berhan", geez: "ብርሃን", translit: "bərhan", meaning: "light", theme: "scripture" },
  { id: "vocab-qal", geez: "ቃል", translit: "qal", meaning: "word, voice", theme: "scripture" },
  { id: "vocab-may", geez: "ማይ", translit: "may", meaning: "water", theme: "everyday" },
  { id: "vocab-bet", geez: "ቤት", translit: "bet", meaning: "house", theme: "everyday" },
  { id: "vocab-negus", geez: "ንጉሥ", translit: "nəguś", meaning: "king", theme: "everyday" },
  { id: "vocab-salam", geez: "ሰላም", translit: "sälam", meaning: "peace", theme: "everyday" },
  { id: "vocab-lebb", geez: "ልብ", translit: "ləbb", meaning: "heart", theme: "everyday" },

  // Batch 2: more of Genesis 1 (darkness, spirit, day and night), and family.
  { id: "vocab-selmet", geez: "ጽልመት", translit: "ṣəlmät", meaning: "darkness", theme: "scripture" },
  { id: "vocab-menfes", geez: "መንፈስ", translit: "mänfäs", meaning: "spirit", theme: "scripture" },
  { id: "vocab-mealt", geez: "መዓልት", translit: "mäʿalt", meaning: "day, daytime", theme: "scripture" },
  { id: "vocab-lelit", geez: "ሌሊት", translit: "lelit", meaning: "night", theme: "scripture" },
  { id: "vocab-qeddus", geez: "ቅዱስ", translit: "qəddus", meaning: "holy", theme: "scripture" },
  { id: "vocab-ab", geez: "አብ", translit: "ʾab", meaning: "father", theme: "everyday" },
  { id: "vocab-weld", geez: "ወልድ", translit: "wäld", meaning: "son, child", theme: "everyday" },
  { id: "vocab-beesi", geez: "ብእሲ", translit: "bəʾəsi", meaning: "man, husband", theme: "everyday" },
  { id: "vocab-beesit", geez: "ብእሲት", translit: "bəʾəsit", meaning: "woman, wife", theme: "everyday" },

  // Batch 3: the lights and the sea of Genesis 1, life and the world, and two
  // everyday words.
  { id: "vocab-dehay", geez: "ፀሐይ", translit: "ḍäḥäy", meaning: "sun", theme: "scripture" },
  { id: "vocab-warh", geez: "ወርኅ", translit: "wärḫ", meaning: "moon, month", theme: "scripture" },
  { id: "vocab-kokab", geez: "ኮከብ", translit: "kokäb", meaning: "star", theme: "scripture" },
  { id: "vocab-bahr", geez: "ባሕር", translit: "baḥr", meaning: "sea", theme: "scripture" },
  { id: "vocab-heywat", geez: "ሕይወት", translit: "ḥəywät", meaning: "life", theme: "scripture" },
  { id: "vocab-alam", geez: "ዓለም", translit: "ʿaläm", meaning: "world, age", theme: "scripture" },
  { id: "vocab-em", geez: "እም", translit: "ʾəm", meaning: "mother", theme: "everyday" },
  { id: "vocab-hebst", geez: "ኅብስት", translit: "ḫəbst", meaning: "bread", theme: "everyday" },

  // Batch 4: the body (three of these, ርእስ, ዐይን and አፍ, are also the names
  // of Fidel letters), and the soul.
  { id: "vocab-res", geez: "ርእስ", translit: "rəʾs", meaning: "head", theme: "body" },
  { id: "vocab-ayn", geez: "ዐይን", translit: "ʿäyn", meaning: "eye", theme: "body" },
  { id: "vocab-ezn", geez: "እዝን", translit: "ʾəzn", meaning: "ear", theme: "body" },
  { id: "vocab-af", geez: "አፍ", translit: "ʾaf", meaning: "mouth", theme: "body" },
  { id: "vocab-ed", geez: "እድ", translit: "ʾəd", meaning: "hand", theme: "body" },
  { id: "vocab-egr", geez: "እግር", translit: "ʾəgr", meaning: "foot", theme: "body" },
  { id: "vocab-dam", geez: "ደም", translit: "däm", meaning: "blood", theme: "body" },
  { id: "vocab-sega", geez: "ሥጋ", translit: "śəga", meaning: "flesh, body", theme: "body" },
  { id: "vocab-nafs", geez: "ነፍስ", translit: "näfs", meaning: "soul", theme: "scripture" },

  // Batch 5: nature, fire, wind and rain, and the trees, fruit and birds of
  // Genesis 1. ዕፅ and ዖፍ start with ዐ (ʿ), like ዐይን. (ዕፅ is vocab-eds because
  // vocab-ed is already እድ, hand.)
  { id: "vocab-esat", geez: "እሳት", translit: "ʾəsat", meaning: "fire", theme: "nature" },
  { id: "vocab-nafas", geez: "ነፋስ", translit: "näfas", meaning: "wind", theme: "nature" },
  { id: "vocab-zenam", geez: "ዝናም", translit: "zənam", meaning: "rain", theme: "nature" },
  { id: "vocab-debr", geez: "ደብር", translit: "däbr", meaning: "mountain", theme: "nature" },
  { id: "vocab-ebn", geez: "እብን", translit: "ʾəbn", meaning: "stone", theme: "nature" },
  { id: "vocab-eds", geez: "ዕፅ", translit: "ʿəḍ", meaning: "tree, wood", theme: "nature" },
  { id: "vocab-fere", geez: "ፍሬ", translit: "fəre", meaning: "fruit", theme: "nature" },
  { id: "vocab-of", geez: "ዖፍ", translit: "ʿof", meaning: "bird, birds", theme: "nature" },

  // Batch 6: animals. ዓሣ starts with ዓ (ʿa, 4th order of ዐ) and ends with ሣ
  // (śa), like ሥጋ; በግዕ ends with ዕ (ʿ, 6th order of ዐ).
  { id: "vocab-anbasa", geez: "አንበሳ", translit: "ʾanbäsa", meaning: "lion", theme: "animals" },
  { id: "vocab-feres", geez: "ፈረስ", translit: "färäs", meaning: "horse", theme: "animals" },
  { id: "vocab-kalb", geez: "ከልብ", translit: "kälb", meaning: "dog", theme: "animals" },
  { id: "vocab-bag", geez: "በግዕ", translit: "bägʿ", meaning: "sheep", theme: "animals" },
  { id: "vocab-gamal", geez: "ገመል", translit: "gämäl", meaning: "camel", theme: "animals" },
  { id: "vocab-asa", geez: "ዓሣ", translit: "ʿaśa", meaning: "fish", theme: "animals" },
];

export function wordsByTheme(theme: VocabTheme, words: VocabWord[] = VOCABULARY): VocabWord[] {
  return words.filter((w) => w.theme === theme);
}
