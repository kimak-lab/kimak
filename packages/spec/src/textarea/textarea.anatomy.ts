import { createAnatomy } from "../anatomy.js";

/** The parts of a textarea: the native `<textarea>` element itself. */
export const textareaAnatomy = /* @__PURE__ */ createAnatomy("textarea", ["root"] as const);

/** The name of a textarea part. */
export type TextareaPart = (typeof textareaAnatomy.parts)[number];
