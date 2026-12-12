import { createAnatomy } from "../anatomy.js";

/** The parts of an input: the native `<input>` element itself. */
export const inputAnatomy = /* @__PURE__ */ createAnatomy("input", ["root"] as const);

/** The name of an input part. */
export type InputPart = (typeof inputAnatomy.parts)[number];
