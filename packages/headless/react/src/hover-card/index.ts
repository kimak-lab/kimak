import {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
} from "./hover-card.js";

export {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
  useHoverCard,
  type HoverCardArrowProps,
  type HoverCardContentProps,
  type HoverCardPortalProps,
  type HoverCardPositionerProps,
  type HoverCardRootProps,
  type HoverCardTriggerProps,
} from "./hover-card.js";
export { hoverCardAnatomy } from "@kimak/spec";

/**
 * The hover card parts as one namespace: `HoverCard.Root`, `HoverCard.Trigger`,
 * `HoverCard.Portal`, `HoverCard.Positioner`, `HoverCard.Content`, `HoverCard.Arrow`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`HoverCardTrigger`) are the same
 * components.
 */
export const HoverCard = {
  Root: HoverCardRoot,
  Trigger: HoverCardTrigger,
  Portal: HoverCardPortal,
  Positioner: HoverCardPositioner,
  Content: HoverCardContent,
  Arrow: HoverCardArrow,
};
