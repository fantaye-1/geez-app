"use client";

import { useEffect, useRef } from "react";
import { choiceIndexForKey } from "./answerKeys";

/**
 * Number keys answer a multiple-choice question: 1 picks the first choice,
 * 2 the second, … Pass null while no question is waiting for an answer.
 */
export function useAnswerKeys<T>(choices: readonly T[] | null, onAnswer: (choice: T) => void) {
  // Always call the latest handler without re-adding the listener each render.
  const answerRef = useRef(onAnswer);
  answerRef.current = onAnswer;

  useEffect(() => {
    if (!choices) return;
    const current = choices;
    function onKeyDown(e: KeyboardEvent) {
      const i = choiceIndexForKey(e, current.length);
      if (i === null) return;
      e.preventDefault();
      answerRef.current(current[i]);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choices]);
}
