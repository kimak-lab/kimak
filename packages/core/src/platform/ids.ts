/**
 * Creates a random id with a readable prefix.
 *
 * It is not stable across server and client, so adapters never use it for a component's default
 * id (they call the framework's own id API). It is for ids that only exist in the browser.
 *
 * @example
 * ```ts
 * createId("toast"); // "toast-3f2c…"
 * ```
 */
export function createId(prefix = "kimak"): string {
  const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}-${random}`;
}

/**
 * Generates the id of every part of a component from the component's `id`.
 *
 * The `root` part gets `id` itself, so `<Checkbox id="terms">` renders `id="terms"` and a
 * `<label for="terms">` reaches it. Every other part gets `<id>:<part>`.
 *
 * @param id - The component's `id` prop, or the id its adapter generated.
 * @param parts - The part names, usually `anatomy.parts`.
 *
 * @example
 * ```ts
 * createIds("terms", ["root", "indicator"]);
 * // { root: "terms", indicator: "terms:indicator" }
 * ```
 */
export function createIds<const TParts extends readonly string[]>(
  id: string,
  parts: TParts,
): Record<TParts[number], string> {
  const ids = {} as Record<TParts[number], string>;
  for (const part of parts) {
    ids[part as TParts[number]] = part === "root" ? id : `${id}:${part}`;
  }
  return ids;
}

/**
 * The id of one item of a collection part (a tab, a panel, an option): `<id>:<part>:<value>`.
 *
 * A value is consumer data and may hold any character. White space would break every id
 * reference to the item, because `aria-controls`, `aria-labelledby` and `aria-describedby` are
 * space-separated lists, so each character outside `A-Z`, `a-z`, `0-9` and `-` is replaced by
 * its code point between underscores. Two different values never give the same id.
 *
 * @param id - The component's `id`.
 * @param part - The part name, such as `trigger` or `content`.
 * @param value - The item's value.
 *
 * @example
 * ```ts
 * createItemId("settings", "trigger", "account");   // "settings:trigger:account"
 * createItemId("settings", "trigger", "my account"); // "settings:trigger:my_20_account"
 * ```
 */
export function createItemId(id: string, part: string, value: string): string {
  const token = value.replace(
    /[^A-Za-z0-9-]/gu,
    (char) => `_${(char.codePointAt(0) ?? 0).toString(16)}_`,
  );
  return `${id}:${part}:${token}`;
}
