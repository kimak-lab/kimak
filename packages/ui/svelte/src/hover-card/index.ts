import { HoverCardRoot, HoverCardTrigger } from "@kimak/headless-svelte";
import HoverCardContent from "./content.svelte";
import HoverCardComponent from "./hover-card.svelte";

export { HoverCardContent, HoverCardTrigger };

/**
 * The hover card root. Also carries the parts as static members (`HoverCard.Root`,
 * `HoverCard.Trigger`, `HoverCard.Content`). `HoverCard.Content` is the sugar content (portal +
 * positioner + content, with an arrow on request), like the flat `HoverCardContent`.
 */
export const HoverCard = Object.assign(HoverCardComponent, {
  Root: HoverCardRoot,
  Trigger: HoverCardTrigger,
  Content: HoverCardContent,
});

export { useHoverCard } from "@kimak/headless-svelte";
export type {
  HoverCardRootProps as HoverCardProps,
  HoverCardTriggerProps,
} from "@kimak/headless-svelte";
export type { HoverCardContentProps } from "./content.svelte";
