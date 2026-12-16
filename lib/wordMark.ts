// The progress mark shown on a vocabulary card for signed-in learners,
// matching the Fidel chart's dots: filled gold = mastered, outline = learning.

import type { SrsState, SrsStatus } from "@/lib/srs";

export type WordMark = {
  status: SrsStatus;
  /** Due for review today (or overdue) */
  due: boolean;
  /** Short visible text, e.g. "Learning · due" */
  label: string;
};

/**
 * @param state the word's saved review state, if it has one
 * @param today YYYY-MM-DD in the learner's local time
 * @returns null for a word the learner hasn't practiced yet
 */
export function wordMark(state: SrsState | undefined, today: string): WordMark | null {
  if (!state) return null;
  const due = state.dueDate <= today;
  const base = state.status === "mastered" ? "Mastered" : "Learning";
  return { status: state.status, due, label: due ? `${base} · due` : base };
}
