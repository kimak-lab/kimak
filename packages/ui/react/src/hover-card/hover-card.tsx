"use client";

import {
  HoverCardArrow,
  HoverCardContent as HoverCardContentPart,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
  type HoverCardContentProps as HoverCardContentPartProps,
  type HoverCardRootProps,
} from "@kimak/headless-react/hover-card";

/** Props of {@link HoverCard}: the hover card machine props (`open`, `side`, `openDelay`, …) and the parts. */
export type HoverCardProps = HoverCardRootProps;

/**
 * The hover card root: runs the machine and provides it to `HoverCardTrigger` and
 * `HoverCardContent`. Renders no DOM.
 *
 * The parts are also available as static members (`HoverCard.Trigger`, `HoverCard.Content`, …)
 * for client components. From a Server Component use the flat names.
 *
 * A hover card is supplementary: it previews what is behind a link for sighted users and is not
 * announced to screen readers. Everything in it must also be reachable by following the link.
 *
 * @example
 * ```tsx
 * <HoverCard>
 *   <HoverCardTrigger href="/ada">Ada Lovelace</HoverCardTrigger>
 *   <HoverCardContent>
 *     <p>Mathematician, wrote the first program.</p>
 *   </HoverCardContent>
 * </HoverCard>
 * ```
 */
export function HoverCard(props: HoverCardProps) {
  return <HoverCardRoot {...props} />;
}

/** Props of {@link HoverCardContent}: the headless content props plus the portal and arrow options. */
export interface HoverCardContentProps extends HoverCardContentPartProps {
  /**
   * Renders into a portal so the card escapes clipping ancestors. With `false` the card renders
   * next to the trigger, so Tab from the trigger reaches the links inside it.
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
  /**
   * Renders an arrow that points at the trigger.
   *
   * @default false
   */
  showArrow?: boolean;
}

/**
 * The card with its plumbing: a portal, the positioner, the content, and an arrow when
 * `showArrow` is set, in one part. `side`, `align`, and `sideOffset` are props of the root. Props
 * other than `portalled`, `container`, `showArrow`, and `forceMount` go to the content.
 */
export function HoverCardContent({
  portalled = true,
  container,
  showArrow = false,
  forceMount,
  children,
  ...props
}: HoverCardContentProps) {
  const tree = (
    <HoverCardPositioner forceMount={forceMount}>
      <HoverCardContentPart forceMount={forceMount} {...props}>
        {children}
        {showArrow ? <HoverCardArrow /> : null}
      </HoverCardContentPart>
    </HoverCardPositioner>
  );
  return portalled ? <HoverCardPortal container={container}>{tree}</HoverCardPortal> : tree;
}

/** The headless root. Same as {@link HoverCard} itself. */
HoverCard.Root = HoverCardRoot;
/** The trigger link. Same as `HoverCardTrigger`. */
HoverCard.Trigger = HoverCardTrigger;
/** The portalled, positioned card, with an arrow on request. Same as {@link HoverCardContent}. */
HoverCard.Content = HoverCardContent;
