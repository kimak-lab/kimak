import type { SheetEvents, SheetProps as SheetSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

/** Props of the sheet machine: the spec props, the event callbacks, and the core common props. */
export interface SheetProps extends SheetSpecProps, SheetEvents, CommonProps {}
