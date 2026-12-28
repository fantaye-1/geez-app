"use client";

import { useEffect, type RefObject } from "react";
import { shouldMoveFocus } from "./quizFocus";

/**
 * Each time `step` changes, move focus into `ref` (or to the first element
 * in it matching `selector`), unless the person has focused something else.
 * Does nothing while `ref` isn't rendered.
 */
export function useQuizFocus(
  step: unknown,
  ref: RefObject<HTMLElement | null>,
  selector?: string
) {
  useEffect(() => {
    const region = ref.current;
    if (!region) return;
    if (!shouldMoveFocus(document.activeElement, document.body, region)) return;
    const target = selector ? region.querySelector<HTMLElement>(selector) : region;
    target?.focus();
  }, [step, ref, selector]);
}
