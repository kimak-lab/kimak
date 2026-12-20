import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";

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

/**
 * The link attributes a part accepts so it can be composed onto an `<a>` through `as="a"`. The
 * native button attributes are dropped at runtime then, and these reach the anchor.
 */
export type LinkAttributes = Pick<HTMLAnchorAttributes, "href" | "target" | "rel" | "download">;

/**
 * Props of a part that renders a `<button>` by default: the native button attributes (`disabled`,
 * `form`, `name`, `value`, …) except `type`, which the part sets, the {@link LinkAttributes} for
 * `as="a"`, `as`, and `ref`. A part with machine props of its own extends it with
 * `Omit<ButtonPartProps, keyof MachineProps>`.
 */
export interface ButtonPartProps
  extends
    Omit<HTMLButtonAttributes, "type">,
    LinkAttributes,
    Pick<PartProps<HTMLButtonElement>, "as" | "ref"> {}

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
