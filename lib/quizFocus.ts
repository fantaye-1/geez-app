// Focus handling for quizzes: when the next question (or the results)
// replaces the buttons someone was using, the element they had focused is
// gone and the browser drops focus to <body>. Keyboard and screen-reader
// users then have to tab back through the page to find the answers.

/** Anything that can say whether it holds another node (a DOM element). */
export type FocusRegion = { contains(other: unknown): boolean };

/**
 * True when it's safe to move focus to the new question or results: focus
 * was lost (nothing or <body> focused) or is still inside the region being
 * replaced. False when the person has focused something else on purpose,
 * such as the sound toggle or a link, so we never pull focus away from it.
 */
export function shouldMoveFocus(
  active: unknown,
  body: unknown,
  region: FocusRegion | null
): boolean {
  if (active == null || active === body) return true;
  return region !== null && region.contains(active);
}
