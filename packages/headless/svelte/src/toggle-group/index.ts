import ToggleGroupItem from "./item.svelte";
import ToggleGroupRoot from "./root.svelte";

export { ToggleGroupItem, ToggleGroupRoot };

/** The toggle group parts as one namespace: `ToggleGroup.Root`, `ToggleGroup.Item`. */
export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
};

export { useToggleGroup } from "./context.js";
export type { ToggleGroupItemProps, ToggleGroupRootProps } from "./types.js";
export { toggleGroupAnatomy } from "@kimak/spec";
