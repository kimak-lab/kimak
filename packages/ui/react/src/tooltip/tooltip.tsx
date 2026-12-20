"use client";

import {
  TooltipArrow,
  TooltipContent as TooltipContentPart,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  type TooltipContentProps as TooltipContentPartProps,
  type TooltipRootProps,
} from "@kimak/headless-react/tooltip";

/** Props of {@link Tooltip}: the tooltip machine props (`open`, `side`, `openDelay`, …) and the parts. */
export type TooltipProps = TooltipRootProps;

/**
 * The tooltip root: runs the machine and provides it to `TooltipTrigger` and `TooltipContent`.
 * Renders no DOM. Put the tooltips of an app or a toolbar inside one `TooltipProvider` to share
 * their delays.
 *
 * The parts are also available as static members (`Tooltip.Trigger`, `Tooltip.Content`, …) for
 * client components. From a Server Component use the flat names.
 *
 * A tooltip describes its trigger, it does not name it: an icon-only trigger still needs an
 * `aria-label`.
 *
 * @example
 * ```tsx
 * <TooltipProvider>
 *   <Tooltip>
 *     <TooltipTrigger aria-label="Save">
 *       <SaveIcon />
 *     </TooltipTrigger>
 *     <TooltipContent>Save the document</TooltipContent>
 *   </Tooltip>
 * </TooltipProvider>
 * ```
 */
export function Tooltip(props: TooltipProps) {
  return <TooltipRoot {...props} />;
}

/** Props of {@link TooltipContent}: the headless content props plus the portal and arrow options. */
export interface TooltipContentProps extends TooltipContentPartProps {
  /**
   * The portal target.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders an arrow that points at the trigger.
   *
   * @default true
   */
  showArrow?: boolean;
}

/**
 * The tooltip bubble with its plumbing: a portal, the positioner, the `role="tooltip"` content,
 * and an arrow, in one part. `side`, `align`, and `sideOffset` are props of the root. Props other
 * than `container`, `showArrow`, and `forceMount` go to the content.
 */
export function TooltipContent({
  container,
  showArrow = true,
  forceMount,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPortal container={container}>
      <TooltipPositioner forceMount={forceMount}>
        <TooltipContentPart forceMount={forceMount} {...props}>
          {children}
          {showArrow ? <TooltipArrow /> : null}
        </TooltipContentPart>
      </TooltipPositioner>
    </TooltipPortal>
  );
}

/** The headless root. Same as {@link Tooltip} itself. */
Tooltip.Root = TooltipRoot;
/** Shares the delays of the tooltips below it. Same as `TooltipProvider`. */
Tooltip.Provider = TooltipProvider;
/** The trigger button. Same as `TooltipTrigger`. */
Tooltip.Trigger = TooltipTrigger;
/** The portalled, positioned bubble with its arrow. Same as {@link TooltipContent}. */
Tooltip.Content = TooltipContent;
