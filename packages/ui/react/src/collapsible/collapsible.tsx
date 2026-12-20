"use client";

import {
  CollapsibleContent,
  CollapsibleRoot,
  CollapsibleTrigger,
  type CollapsibleRootProps,
} from "@kimak/headless-react/collapsible";

/** Props of {@link Collapsible}: the collapsible machine props (`open`, `defaultOpen`, …) and the root `<div>` attributes. */
export type CollapsibleProps = CollapsibleRootProps;

/**
 * A region that a trigger shows and hides: the root `<div>` that runs the machine and holds one
 * `CollapsibleTrigger` and one `CollapsibleContent`. The content animates its height to and from
 * its natural size when the Tailwind recipe is installed.
 *
 * The parts are also available as static members (`Collapsible.Trigger`, `Collapsible.Content`)
 * for client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Collapsible>
 *   <CollapsibleTrigger>Show details</CollapsibleTrigger>
 *   <CollapsibleContent>The details.</CollapsibleContent>
 * </Collapsible>
 * ```
 */
export function Collapsible(props: CollapsibleProps) {
  return <CollapsibleRoot {...props} />;
}

/** The headless root. Same as `CollapsibleRoot`. */
Collapsible.Root = CollapsibleRoot;
/** The button that toggles the content. Same as `CollapsibleTrigger`. */
Collapsible.Trigger = CollapsibleTrigger;
/** The content that is shown while open. Same as `CollapsibleContent`. */
Collapsible.Content = CollapsibleContent;
