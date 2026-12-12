import { ToggleGroupItem, ToggleGroupRoot } from "./toggle-group.js";

export {
  ToggleGroupItem,
  ToggleGroupRoot,
  useToggleGroup,
  type ToggleGroupItemProps,
  type ToggleGroupRootProps,
} from "./toggle-group.js";
export { toggleGroupAnatomy } from "@kimak/spec";

/**
 * The toggle group parts as one namespace: `ToggleGroup.Root`, `ToggleGroup.Item`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references that
 * Server Components can render too. The flat names (`ToggleGroupItem`) are the same components.
 */
export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
};
