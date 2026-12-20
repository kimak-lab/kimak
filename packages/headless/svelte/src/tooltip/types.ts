import type { TooltipProps } from "@kimak/core";
import type { Snippet } from "svelte";
import type { ButtonPartProps, PartProps, PortalProps, PresencePartProps } from "../types.js";

/** Props of `TooltipProvider`: the delays the tooltips below it share. */
export interface TooltipProviderProps {
  /**
   * The open delay of the tooltips inside that set none of their own, in ms.
   * @default 700
   */
  openDelay?: number;
  /**
   * The close delay of the tooltips inside that set none of their own, in ms.
   * @default 0
   */
  closeDelay?: number;
  /**
   * How long after a tooltip closed the next one still opens without its open delay, in ms.
   * @default 300
   */
  skipDelay?: number;
  /** The tooltips, anywhere below. */
  children?: Snippet;
}

/**
 * Props of `TooltipRoot`: the tooltip machine props. Supports `bind:open` next to
 * `onOpenChange`. The group comes from the closest `TooltipProvider`, so it is not a prop.
 */
export interface TooltipRootProps extends Omit<TooltipProps, "group"> {
  /** The trigger and the content. */
  children?: Snippet;
}

/**
 * Props of `TooltipTrigger`, the element the tooltip describes: the native button attributes,
 * and the link attributes for `as="a"`. Its default tag is `button`.
 */
export type TooltipTriggerProps = ButtonPartProps;

/** Props of `TooltipPortal`: what to render and where. */
export type TooltipPortalProps = PortalProps;

/** Props of `TooltipPositioner`, the fixed-position wrapper placed next to the trigger. */
export type TooltipPositionerProps = PresencePartProps;

/** Props of `TooltipContent`, the `role="tooltip"` bubble inside the positioner. */
export type TooltipContentProps = PresencePartProps;

/** Props of `TooltipArrow`, the decorative pointer toward the trigger. */
export type TooltipArrowProps = PartProps;
