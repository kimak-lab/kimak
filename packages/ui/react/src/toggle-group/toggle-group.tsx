"use client";

import { createContext, useContext, useMemo } from "react";
import type { ToggleSize, ToggleVariant } from "@kimak/spec";
import { mergeProps } from "@kimak/headless-react";
import {
  ToggleGroupItem as ToggleGroupItemPart,
  ToggleGroupRoot,
  type ToggleGroupItemProps as ToggleGroupItemPartProps,
  type ToggleGroupRootProps,
} from "@kimak/headless-react/toggle-group";
import { toggleGroupAttrs, toggleGroupItemAttrs } from "./toggle-group-attrs.js";

/** The look a group passes down to its items. */
interface ToggleGroupLook {
  variant?: ToggleVariant | undefined;
  size?: ToggleSize | undefined;
}

const ToggleGroupLookContext = createContext<ToggleGroupLook>({});
ToggleGroupLookContext.displayName = "ToggleGroupLookContext";

/** Props of {@link ToggleGroup}: the headless root props plus the look props of every item. */
export interface ToggleGroupProps extends ToggleGroupRootProps {
  /**
   * The look of every item, written as `data-variant` on the group and on the items. An item's
   * own `variant` wins.
   *
   * @default "default"
   */
  variant?: ToggleVariant;
  /**
   * The size of every item, written as `data-size` on the group and on the items. An item's own
   * `size` wins.
   *
   * @default "md"
   */
  size?: ToggleSize;
}

/**
 * A set of toggle buttons that holds on/off state, joined into one control: the headless root
 * with `variant` and `size` written as data attributes and passed down to every
 * {@link ToggleGroupItem}. Name it with `aria-label`. For a row of action buttons, use a
 * `ButtonGroup`.
 *
 * `ToggleGroup.Root` is the headless root, without the look; `ToggleGroup.Item` is
 * {@link ToggleGroupItem}.
 *
 * @example
 * ```tsx
 * <ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
 *   <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon /></ToggleGroupItem>
 *   <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon /></ToggleGroupItem>
 * </ToggleGroup>
 * ```
 */
export function ToggleGroup({ variant, size, children, ...props }: ToggleGroupProps) {
  // Memoized so the items, which read it, re-render only when the look changes.
  const look = useMemo(() => ({ variant, size }), [variant, size]);
  return (
    <ToggleGroupRoot {...mergeProps(toggleGroupAttrs({ variant, size }), props)}>
      <ToggleGroupLookContext value={look}>{children}</ToggleGroupLookContext>
    </ToggleGroupRoot>
  );
}

/** Props of {@link ToggleGroupItem}: the headless item props plus the look props. */
export interface ToggleGroupItemProps extends ToggleGroupItemPartProps {
  /**
   * The look, written as `data-variant`.
   *
   * @default the group's variant
   */
  variant?: ToggleVariant;
  /**
   * The size, written as `data-size`.
   *
   * @default the group's size
   */
  size?: ToggleSize;
}

/**
 * One toggle button of a {@link ToggleGroup}, in the group's `variant` and `size` unless it sets
 * its own. Its children are the accessible name; give an icon-only item an `aria-label`.
 */
export function ToggleGroupItem({ variant, size, value, ...props }: ToggleGroupItemProps) {
  const group = useContext(ToggleGroupLookContext);
  return (
    <ToggleGroupItemPart
      value={value}
      {...mergeProps(
        toggleGroupItemAttrs({ variant: variant ?? group.variant, size: size ?? group.size }),
        props,
      )}
    />
  );
}

/** The headless root, without the look props. Same as `ToggleGroupRoot`. */
ToggleGroup.Root = ToggleGroupRoot;
/** An item in the group's look. Same as `ToggleGroupItem`. */
ToggleGroup.Item = ToggleGroupItem;
