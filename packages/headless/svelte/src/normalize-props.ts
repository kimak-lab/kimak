import { createNormalizer, type Dict } from "@kimak/core";
import { refToAttachment } from "./ref-attachment.js";

/**
 * The prop bag `connect()` returns per host tag in the Svelte adapter: plain
 * attributes, lowercase event handlers (`onclick`), a `style` string, and the
 * part's ref as an attachment under a symbol key. Spread it onto the element.
 */
export interface SveltePropTypes {
  /** Props for a generic element part (`div`, `span`, `p`, …). */
  element: Record<string, unknown>;
  /** Props for a button part. */
  button: Record<string, unknown>;
  /** Props for a label part. */
  label: Record<string, unknown>;
  /** Props for an input part. */
  input: Record<string, unknown>;
}

function toSvelteEventKey(key: string): string | null {
  if (!key.startsWith("on") || key.length < 3) return null;
  return `on${key.slice(2).toLowerCase()}`;
}

function toCssProperty(key: string): string {
  if (key.startsWith("--")) return key;
  return key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

/** Svelte spreads `style` as an attribute string, so serialize the object dialect. */
function toStyleString(style: Record<string, unknown>): string {
  const declarations: string[] = [];
  for (const [key, value] of Object.entries(style)) {
    if (value == null || value === "") continue;
    declarations.push(`${toCssProperty(key)}: ${String(value)}`);
  }
  return declarations.join("; ");
}

function remapReactDialect(props: Dict): Dict {
  const next: Dict = refToAttachment({ ...props });

  if ("htmlFor" in next) {
    next.for = next.htmlFor;
    delete next.htmlFor;
  }

  if ("className" in next) {
    next.class = next.className;
    delete next.className;
  }

  if ("tabIndex" in next) {
    next.tabindex = next.tabIndex;
    delete next.tabIndex;
  }

  // Svelte would accept `readOnly` too, but a consumer writes the native `readonly`. One
  // spelling keeps both under the same key, so the consumer's value wins when props merge.
  if ("readOnly" in next) {
    next.readonly = next.readOnly;
    delete next.readOnly;
  }

  if (next.style && typeof next.style === "object") {
    next.style = toStyleString(next.style as Record<string, unknown>);
  }

  for (const key of Object.keys(next)) {
    const svelteKey = toSvelteEventKey(key);
    if (svelteKey && svelteKey !== key) {
      next[svelteKey] = next[key];
      delete next[key];
    }
  }

  return next;
}

/**
 * Maps the React-shaped dialect `connect()` emits onto Svelte element props:
 * `htmlFor` → `for`, `className` → `class`, `tabIndex` → `tabindex`,
 * `onClick` → `onclick`, object `style` → a `style` string, and callback
 * `ref` → an attachment that stays stable while the ref does.
 *
 * Pass it to `connect<Pascal>(service, normalizeProps)`.
 *
 * @example
 * ```ts
 * const api = $derived.by(() => connectPopover(tracked(service), normalizeProps));
 * ```
 */
export const normalizeProps = createNormalizer<SveltePropTypes>(remapReactDialect);
