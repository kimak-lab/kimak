import { AvatarFallback, AvatarImage, AvatarRoot } from "@kimak/headless-svelte/avatar";
import AvatarComponent from "./avatar.svelte";

export { AvatarFallback, AvatarImage, AvatarRoot };

/**
 * A picture with a fallback, with the `size` look. Also carries the headless parts as static
 * members (`Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`), the same components as the flat
 * `AvatarRoot`, `AvatarImage`, and `AvatarFallback`.
 */
export const Avatar = Object.assign(AvatarComponent, {
  Root: AvatarRoot,
  Image: AvatarImage,
  Fallback: AvatarFallback,
});

export {
  useAvatar,
  type AvatarFallbackProps,
  type AvatarImageProps,
  type AvatarRootProps,
} from "@kimak/headless-svelte/avatar";
export type { AvatarProps } from "./avatar.svelte";
export {
  avatarAttrs,
  avatarSizes,
  avatarStatuses,
  type AvatarSize,
  type AvatarStatus,
} from "./avatar-attrs.js";
