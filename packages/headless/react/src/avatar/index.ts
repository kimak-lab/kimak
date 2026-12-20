import { AvatarFallback, AvatarImage, AvatarRoot } from "./avatar.js";

export {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
  useAvatar,
  type AvatarFallbackProps,
  type AvatarImageProps,
  type AvatarRootProps,
} from "./avatar.js";
export { avatarAnatomy } from "@kimak/spec";

/**
 * The avatar parts as one namespace: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references
 * that Server Components can render too. The flat names (`AvatarImage`) are the same components.
 */
export const Avatar = {
  Root: AvatarRoot,
  Image: AvatarImage,
  Fallback: AvatarFallback,
};
