import { mergeProps as mergeCoreProps, type Dict } from "@kimak/core";
import { refToAttachment } from "./ref-attachment.js";

/**
 * Merges prop bags from left to right for a Svelte part: the props from
 * `connect()` first, the consumer's props last.
 *
 * It follows core `mergeProps` (classes joined, handlers chained, last
 * defined value wins) and adds what Svelte needs:
 *
 * - Every `ref` becomes its own attachment (see `refToAttachment`), so the
 *   part's ref and a consumer's `ref` both receive the node, and neither is
 *   re-attached when the merge runs again.
 * - Attachments passed with `{@attach}` on the component travel through
 *   untouched.
 * - `style` strings are joined, so consumer styles extend part styles (such
 *   as the positioner placement) instead of replacing them.
 *
 * @example
 * ```ts
 * const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
 * // <svelte:element this={as} {...merged}>
 * ```
 */
export function mergeProps(...bags: Array<object | undefined>): Dict {
  const dicts = bags.filter((bag) => bag != null).map((bag) => refToAttachment(bag as Dict));
  const merged: Dict = mergeCoreProps(...dicts);
  const styles = dicts
    .map((bag) => bag.style)
    .filter((style): style is string => typeof style === "string" && style.trim() !== "");
  if (styles.length > 1) {
    merged.style = styles.map((style) => style.trim().replace(/;$/, "")).join("; ");
  }
  return merged;
}
