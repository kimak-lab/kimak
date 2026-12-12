import { createNormalizer, type Dict } from "@kimak/core";

/**
 * The prop bags `connect()` returns in the Vue adapter, one per host tag.
 * Pass it as the type argument of a core `*Api`, as in `PopoverApi<VuePropTypes>`.
 */
export interface VuePropTypes {
  /** Props of a generic element part (`div`, `span`, `p`). */
  element: Record<string, unknown>;
  /** Props of a button part. */
  button: Record<string, unknown>;
  /** Props of a label part. */
  label: Record<string, unknown>;
  /** Props of an input part. */
  input: Record<string, unknown>;
}

function toVueEventKey(key: string): string | null {
  if (!key.startsWith("on") || key.length < 3) return null;
  const type = key.slice(2);
  const first = type.charAt(0);
  if (!first) return null;
  return `on${first.toUpperCase()}${type.slice(1).toLowerCase()}`;
}

function remapReactDialect(props: Dict): Dict {
  const next: Dict = { ...props };

  if ("htmlFor" in next) {
    next.for = next.htmlFor;
    delete next.htmlFor;
  }

  if ("className" in next) {
    next.class = next.className;
    delete next.className;
  }

  // A hidden form input's initial state. Vue has no `defaultChecked`: its server renderer would
  // write an unknown `defaultchecked` attribute and the form would lose the value before
  // hydration. `checked` renders the native attribute, and because core never changes the
  // initial state, Vue never patches it after mount: the live state stays with `track*()`.
  if ("defaultChecked" in next) {
    next.checked = next.defaultChecked;
    delete next.defaultChecked;
  }

  for (const key of Object.keys(next)) {
    const vueKey = toVueEventKey(key);
    if (vueKey && vueKey !== key) {
      next[vueKey] = next[key];
      delete next[key];
    }
  }

  return next;
}

/**
 * Remaps the React-shaped props `connect()` emits to Vue vnode props:
 * `htmlFor` becomes `for`, `className` becomes `class`, `defaultChecked` becomes
 * `checked`, and event handlers become Vue listener keys (`onKeyDown` becomes `onKeydown`).
 *
 * @example
 * ```ts
 * const api = connectPopover(service, normalizeProps);
 * ```
 */
export const normalizeProps = createNormalizer<VuePropTypes>(remapReactDialect);
