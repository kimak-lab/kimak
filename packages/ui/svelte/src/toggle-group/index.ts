import { ToggleGroupRoot } from "@kimak/headless-svelte/toggle-group";
import ToggleGroupItem from "./toggle-group-item.svelte";
import ToggleGroupComponent from "./toggle-group.svelte";

export { ToggleGroupItem, ToggleGroupRoot };

/**
 * A toggle group with the `variant` and `size` look, passed down to its items. Also carries the
 * headless root (`ToggleGroup.Root`, without the look) and the sugar item (`ToggleGroup.Item`,
 * the same component as the flat `ToggleGroupItem`) as static members.
 */
export const ToggleGroup = Object.assign(ToggleGroupComponent, {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
});

export { useToggleGroup, type ToggleGroupRootProps } from "@kimak/headless-svelte/toggle-group";
export type { ToggleGroupProps } from "./toggle-group.svelte";
export type { ToggleGroupItemProps } from "./toggle-group-item.svelte";
export { toggleGroupAttrs, toggleGroupItemAttrs } from "./toggle-group-attrs.js";
