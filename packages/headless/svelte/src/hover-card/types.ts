import type { HoverCardProps } from "@kimak/core";
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
import type { PartProps, PortalProps, PresencePartProps } from "../types.js";

/**
 * Props of `HoverCardRoot`: the hover card machine props. Supports `bind:open` next to
 * `onOpenChange`.
 */
export interface HoverCardRootProps extends HoverCardProps {
  /** The trigger and the content. */
  children?: Snippet;
}

/**
 * Props of `HoverCardTrigger`, the link the card previews: the `<a>` attributes, and the native
 * button attributes a trigger needs with `as="button"`. Its default tag is `a`.
 */
export interface HoverCardTriggerProps
  extends
    HTMLAnchorAttributes,
    Pick<HTMLButtonAttributes, "disabled" | "form" | "name" | "value">,
    Pick<PartProps<HTMLAnchorElement>, "as" | "ref"> {}

/** Props of `HoverCardPortal`: what to render and where. */
export type HoverCardPortalProps = PortalProps;

/** Props of `HoverCardPositioner`, the fixed-position wrapper placed next to the trigger. */
export type HoverCardPositionerProps = PresencePartProps;

/** Props of `HoverCardContent`, the card inside the positioner. */
export type HoverCardContentProps = PresencePartProps;

/** Props of `HoverCardArrow`, the decorative pointer toward the trigger. */
export type HoverCardArrowProps = PartProps;
