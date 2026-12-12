import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the native select: a `root` wrapper around the native `select` element and the
 * chevron `icon` drawn over it.
 */
export const nativeSelectAnatomy = /* @__PURE__ */ createAnatomy("native-select", [
  "root",
  "select",
  "icon",
] as const);

/** The name of a native select part. */
export type NativeSelectPart = (typeof nativeSelectAnatomy.parts)[number];
