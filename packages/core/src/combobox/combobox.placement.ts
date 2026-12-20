import type { PlacementOptions } from "../platform/position.js";
import {
  comboboxDefaults,
  type ComboboxAlign,
  type ComboboxProps,
  type ComboboxSide,
} from "./combobox.types.js";

/** The placement props of a combobox, resolved against the defaults. */
export interface ComboboxPlacement extends Required<
  Pick<PlacementOptions, "sideOffset" | "alignOffset" | "collisionPadding">
> {
  side: ComboboxSide;
  align: ComboboxAlign;
}

/** Resolves where the list is placed against the control. */
export function getComboboxPlacement(props: ComboboxProps): ComboboxPlacement {
  return {
    side: props.side ?? comboboxDefaults.side,
    align: props.align ?? comboboxDefaults.align,
    sideOffset: props.sideOffset ?? comboboxDefaults.sideOffset,
    alignOffset: props.alignOffset ?? comboboxDefaults.alignOffset,
    collisionPadding: props.collisionPadding ?? comboboxDefaults.collisionPadding,
  };
}
