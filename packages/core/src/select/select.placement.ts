import type { PlacementOptions } from "../platform/position.js";
import {
  selectDefaults,
  type SelectAlign,
  type SelectProps,
  type SelectSide,
} from "./select.types.js";

/** The placement props of a select, resolved against the defaults. */
export interface SelectPlacement extends Required<
  Pick<PlacementOptions, "sideOffset" | "alignOffset" | "collisionPadding">
> {
  side: SelectSide;
  align: SelectAlign;
}

/** Resolves where the list is placed against the trigger. */
export function getSelectPlacement(props: SelectProps): SelectPlacement {
  return {
    side: props.side ?? selectDefaults.side,
    align: props.align ?? selectDefaults.align,
    sideOffset: props.sideOffset ?? selectDefaults.sideOffset,
    alignOffset: props.alignOffset ?? selectDefaults.alignOffset,
    collisionPadding: props.collisionPadding ?? selectDefaults.collisionPadding,
  };
}
