import { createAnatomy } from "../anatomy.js";

/**
 * The anatomy of the avatar: a `root` that holds an `image` and a `fallback`. The fallback shows
 * while the image is not loaded.
 */
export const avatarAnatomy = /* @__PURE__ */ createAnatomy("avatar", [
  "root",
  "image",
  "fallback",
] as const);

/** The name of an avatar part. */
export type AvatarPart = (typeof avatarAnatomy.parts)[number];
