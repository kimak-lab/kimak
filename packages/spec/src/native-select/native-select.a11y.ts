import type { KeyBinding } from "../types.js";
import type { NativeSelectPart } from "./native-select.anatomy.js";

/** The native select adds no keys: it keeps the browser's keyboard behavior. */
export const nativeSelectKeyboard = [] as const satisfies readonly KeyBinding<NativeSelectPart>[];

/** The ARIA rules of the native select. */
export const nativeSelectAria = [
  "The select is a native select element, so the browser provides its role, its keyboard behavior, and its option list, including on touch devices.",
  "Name it with a label: Label with htmlFor, or FieldLabel inside a Field.",
  "Inside a Field it takes the field's control id, aria-describedby, aria-invalid, and native disabled and required. Its own disabled and required props win over the field's.",
  "A native select has no read-only state. Inside a read-only Field it carries data-readonly for styling, but the reader can still change it; use disabled when the value must not change.",
  'The chevron is aria-hidden="true", so it is not read.',
] as const;
