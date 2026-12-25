import Link from "next/link";
import type { Metadata } from "next";
import { VOCABULARY } from "@/lib/vocabulary";
import VocabularyThemes from "@/components/VocabularyThemes";

export const metadata: Metadata = {
  title: "Vocabulary (ቃል) · Learn Ge'ez",
  description: "Core Ge'ez words from scripture, everyday use, the body, nature and animals, with transliteration and meaning.",
};

export default function VocabularyPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="font-mono text-xs uppercase tracking-wide text-ink/60">
        <Link href="/" className="hover:text-rubric">
          Home
        </Link>{" "}
        / Vocabulary
      </p>
      <h1 className="mt-3 font-display text-3xl text-ink sm:text-4xl">
        Vocabulary <span className="font-ethiopic text-rubric">ቃል</span>
      </h1>
      <p className="mt-3 max-w-2xl text-ink/80">
        {VOCABULARY.length} core words to start with. Read each word aloud using the{" "}
        <Link href="/learn/script" className="text-rubric underline">
          Fidel chart
        </Link>
        , then check the transliteration and meaning. Each card spells the word out letter by
        letter. A 6th-order letter (vowel ə) is often said with no vowel at all, especially at the
        end of a word: <span lang="gez" className="font-ethiopic">ምድር</span> is said <span className="font-mono">mədr</span>, not{" "}
        <span className="font-mono">mədrə</span>. More words are added in small batches.
      </p>
      <Link
        href="/learn/vocabulary/practice"
        className="mt-5 inline-block rounded-md bg-rubric px-5 py-2.5 font-display text-parchment hover:bg-rubric/90"
      >
        Practice these words
      </Link>

      <VocabularyThemes />
    </main>
  );
}
