import AvatarFallback from "./fallback.svelte";
import AvatarImage from "./image.svelte";
import AvatarRoot from "./root.svelte";

export { AvatarFallback, AvatarImage, AvatarRoot };

/** The avatar parts as one namespace: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`. */
export const Avatar = {
  Root: AvatarRoot,
  Image: AvatarImage,
  Fallback: AvatarFallback,
};

export { useAvatar } from "./context.js";
export type { AvatarFallbackProps, AvatarImageProps, AvatarRootProps } from "./types.js";
export { avatarAnatomy } from "@kimak/spec";
