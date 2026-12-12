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
 * The toggle group parts as one namespace: `ToggleGroup.Root`, `ToggleGroup.Item`. The flat names
 * (`ToggleGroupItem`) are the same components.
 */
export const ToggleGroup = {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
};
