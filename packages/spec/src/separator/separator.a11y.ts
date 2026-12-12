import type { KeyBinding } from "../types.js";
import type { SeparatorPart } from "./separator.anatomy.js";

/** The separator is not focusable and handles no keys. */
export const separatorKeyboard = [] as const satisfies readonly KeyBinding<SeparatorPart>[];

/** The ARIA rules of the separator. */
export const separatorAria = [
  'decorative (the default): root has role="none", so assistive technology skips it',
  'decorative={false}: root has role="separator"; aria-orientation="vertical" is added only when vertical, because horizontal is the implicit value',
  "the separator is static and never focusable; a focusable, resizable separator (a window splitter) needs a value and is a different component",
] as const;
