"use client";

import { Portal } from "@kimak/headless-react";
import {
  PopoverClose,
  PopoverContent as PopoverContentPart,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
  type PopoverContentProps as PopoverContentPartProps,
  type PopoverPositionerProps,
  type PopoverRootProps,
} from "@kimak/headless-react/popover";

/** Props of {@link Popover}: the popover machine props (`open`, `side`, …) and the parts. */
export type PopoverProps = PopoverRootProps;

/**
 * The popover root: runs the machine and provides it to `PopoverTrigger`, `PopoverContent`,
 * and the other parts. Renders no DOM.
 *
 * The parts are also available as static members (`Popover.Trigger`, `Popover.Content`, …) for
 * client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Popover>
 *   <PopoverTrigger>Open</PopoverTrigger>
 *   <PopoverContent>
 *     <PopoverTitle>Dimensions</PopoverTitle>
 *   </PopoverContent>
 * </Popover>
 * ```
 */
export function Popover(props: PopoverProps) {
  return <PopoverRoot {...props} />;
}

/** Props of {@link PopoverContent}: the headless content props plus portal and positioner options. */
export interface PopoverContentProps extends PopoverContentPartProps {
  /**
   * Renders into a portal so the content escapes clipping ancestors.
   *
   * @default true
   */
  portalled?: boolean;
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner `<div>` that wraps the content. */
  positionerProps?: Omit<PopoverPositionerProps, "forceMount">;
}

/**
 * The popover panel with its plumbing: a portal, the positioner, and the `role="dialog"`
 * content in one part. Props other than the portal and positioner options go to the content.
 */
export function PopoverContent({
  portalled = true,
  container,
  positionerProps,
  forceMount,
  ...props
}: PopoverContentProps) {
  const tree = (
    <PopoverPositioner forceMount={forceMount} {...positionerProps}>
      <PopoverContentPart forceMount={forceMount} {...props} />
    </PopoverPositioner>
  );
  return portalled ? <Portal container={container}>{tree}</Portal> : tree;
}

/** The headless root. Same as {@link Popover} itself. */
Popover.Root = PopoverRoot;
/** The trigger button. Same as `PopoverTrigger`. */
Popover.Trigger = PopoverTrigger;
/** The portalled, positioned panel. Same as {@link PopoverContent}. */
Popover.Content = PopoverContent;
/** The content's heading. Same as `PopoverTitle`. */
Popover.Title = PopoverTitle;
/** The content's description. Same as `PopoverDescription`. */
Popover.Description = PopoverDescription;
/** A button that closes the popover. Same as `PopoverClose`. */
Popover.Close = PopoverClose;
