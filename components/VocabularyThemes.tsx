"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { VOCAB_THEMES, VOCABULARY, wordsByTheme } from "@/lib/vocabulary";
import { searchWords } from "@/lib/vocabSearch";
import { spellWord } from "@/lib/spelling";
import { fetchVocabProgress, type ProgressMap } from "@/lib/progress";
import { localDate } from "@/lib/srs";
import { wordMark } from "@/lib/wordMark";
import { useUser } from "@/lib/useUser";

/** The word cards, grouped by theme, with a search box. Signed-in learners also see which
 *  words they've practiced, mastered, or have due, like the Fidel chart. */
export default function VocabularyThemes() {
  const { user } = useUser();
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<ProgressMap | null>(null);
  useEffect(() => {
    setProgress(null);
    if (!user) return;
    let active = true;
    fetchVocabProgress(user.id)
      .then((map) => active && setProgress(map))
      .catch(() => {}); // the word list works fine without marks
    return () => {
      active = false;
    };
  }, [user]);

  const searching = query.trim() !== "";
  const found = searchWords(query);

  function clearSearch() {
    setQuery("");
    searchRef.current?.focus();
  }

  const today = localDate();
  const marks = progress
    ? VOCABULARY.map((w) => wordMark(progress.get(w.id), today))
    : [];
  const mastered = marks.filter((m) => m?.status === "mastered").length;
  const learning = marks.filter((m) => m?.status === "learning").length;
  const due = marks.filter((m) => m?.due).length;

  return (
    <>
      {progress && (
        <p
          className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-ink/60"
          data-testid="vocab-progress-legend"
        >
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2 rounded-full bg-gold" /> Mastered ({mastered})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2 rounded-full border border-gold/70" /> Learning (
            {learning})
          </span>
          {due > 0 && (
            <Link href="/learn/vocabulary/practice" className="text-rubric underline">
              {due} due for review
            </Link>
          )}
        </p>
      )}

      <div className="mt-6 max-w-md">
        <label htmlFor="vocab-search" className="block text-sm text-ink/80">
          Find a word
        </label>
        <input
          ref={searchRef}
          id="vocab-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            // While an Ethiopic keyboard is composing a letter, Escape belongs to it.
            if (e.key === "Escape" && !e.nativeEvent.isComposing) setQuery("");
          }}
          placeholder="light, berhan or ብርሃን"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="mt-1 w-full rounded-md border border-border bg-card px-3 py-2 font-ethiopic text-base text-ink placeholder:text-ink/50"
        />
        <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-ink/70">
          {searching &&
            (found.length === 0
              ? `No words match “${query.trim()}”.`
              : `${found.length} ${found.length === 1 ? "word" : "words"} found`)}
        </p>
        {searching && found.length === 0 && (
          <button type="button" onClick={clearSearch} className="text-rubric underline">
            Show all words
          </button>
        )}
      </div>

      {VOCAB_THEMES.map((theme) => {
        const words = wordsByTheme(theme.id, found);
        if (words.length === 0) return null;
        const headingId = `theme-${theme.id}`;
        return (
          <section key={theme.id} className="mt-8" aria-labelledby={headingId}>
            <h2 id={headingId} className="font-display text-2xl text-ink">
              {theme.title}{" "}
              <span lang="gez" className="font-ethiopic text-xl text-rubric/80">
                {theme.ethiopic}
              </span>
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {words.map((word) => {
                const mark = progress ? wordMark(progress.get(word.id), today) : null;
                return (
                  <li
                    key={word.id}
                    className="rounded-lg border border-border bg-card p-4"
                    data-testid="vocab-word"
                    data-status={mark?.status}
                  >
                    {mark && (
                      <p
                        className={`mb-1 flex items-center justify-end gap-1.5 font-mono text-xs ${
                          mark.due ? "text-rubric" : "text-ink/60"
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`h-2 w-2 rounded-full ${
                            mark.status === "mastered"
                              ? "bg-gold"
                              : "border border-gold/70"
                          }`}
                        />
                        {mark.label}
                      </p>
                    )}
                    <p lang="gez" className="break-words font-ethiopic text-3xl text-rubric">
                      {word.geez}
                    </p>
                    <ol
                      className="mt-2 flex flex-wrap gap-1"
                      aria-label={`Letters of ${word.translit}`}
                      data-testid="vocab-spelling"
                    >
                      {spellWord(word.geez).map((letter, i) => (
                        <li
                          key={i}
                          className="flex min-w-[2.25rem] flex-col items-center rounded border border-border/70 px-1.5 py-0.5"
                          title={`${letter.family.name}, ${letter.order.name} (order ${letter.order.order})`}
                        >
                          <span
                            lang="gez"
                            className="font-ethiopic text-base text-ink"
                            aria-hidden="true"
                          >
                            {letter.char}
                          </span>
                          <span className="font-mono text-xs text-ink/60">{letter.sound}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2 font-mono text-sm text-ink/70">{word.translit}</p>
                    <p className="mt-1 text-ink">{word.meaning}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
