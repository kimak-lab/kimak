import HoverCardArrow from "./arrow.svelte";
import HoverCardContent from "./content.svelte";
import HoverCardPortal from "./portal.svelte";
import HoverCardPositioner from "./positioner.svelte";
import HoverCardRoot from "./root.svelte";
import HoverCardTrigger from "./trigger.svelte";

export {
  HoverCardArrow,
  HoverCardContent,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
};

/**
 * The hover card parts as one namespace: `HoverCard.Root`, `HoverCard.Trigger`,
 * `HoverCard.Portal`, `HoverCard.Positioner`, `HoverCard.Content`, `HoverCard.Arrow`.
 */
export const HoverCard = {
  Root: HoverCardRoot,
  Trigger: HoverCardTrigger,
  Portal: HoverCardPortal,
  Positioner: HoverCardPositioner,
  Content: HoverCardContent,
  Arrow: HoverCardArrow,
};

export { useHoverCard } from "./context.js";
export type {
  HoverCardArrowProps,
  HoverCardContentProps,
  HoverCardPortalProps,
  HoverCardPositionerProps,
  HoverCardRootProps,
  HoverCardTriggerProps,
} from "./types.js";
export { hoverCardAnatomy } from "@kimak/spec";
