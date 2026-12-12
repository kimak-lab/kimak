import { createAnatomy } from "../anatomy.js";

/** The parts of a label: the `<label>` element itself. */
export const labelAnatomy = /* @__PURE__ */ createAnatomy("label", ["root"] as const);

/** The name of a label part. */
export type LabelPart = (typeof labelAnatomy.parts)[number];
