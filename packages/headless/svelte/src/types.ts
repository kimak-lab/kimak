import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

/**
 * A ref a consumer passes to a part: a callback that receives the part's node
 * on mount and `null` on unmount, or an object whose `current` is set.
 */
export type PartRef<E extends HTMLElement = HTMLElement> =
  ((node: E | null) => void) | { current: E | null };

/**
 * Props every rendered part accepts: the host element's attributes (forwarded
 * and merged after the part's own props), `children`, `as`, and `ref`.
 */
export interface PartProps<E extends HTMLElement = HTMLElement> extends HTMLAttributes<E> {
  /**
   * Host tag. Adapter-local composition, not a portable contract: the part's
   * props and behavior move to the element you name.
   */
  as?: string;
  /** Receives the part's DOM node on mount and `null` on unmount. Runs next to the part's own ref. */
  ref?: PartRef<E>;
}

/** Props of a presence part (listed in `spec.presence.parts`). */
export interface PresencePartProps<E extends HTMLElement = HTMLElement> extends PartProps<E> {
  /**
   * Keeps the part mounted while closed, for example to animate it with an
   * external library or to keep it in the DOM for search.
   * @default false
   */
  forceMount?: boolean;
}

/** Props of `Portal`. */
export interface PortalProps {
  /**
   * Element the content is moved into.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** The content to render in the portal. */
  children?: Snippet;
}
