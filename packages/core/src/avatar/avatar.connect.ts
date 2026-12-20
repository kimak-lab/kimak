import { avatarAnatomy, type AvatarPart, type AvatarStatus } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds } from "../platform/ids.js";
import {
  getAvatarImageStatus,
  hasAvatarSource,
  isAvatarFallbackVisible,
  type AvatarService,
} from "./avatar.machine.js";
import type { AvatarFallbackOptions, AvatarImageOptions } from "./avatar.types.js";

/** The api of an avatar: the image status, and the props of each part. */
export interface AvatarApi<T extends PropTypes = DictPropTypes> {
  /**
   * The loading status of the image as the root and the fallback see it. It follows the image
   * part once that has mounted; until then it is `idle`.
   */
  status: AvatarStatus;
  /**
   * Whether the fallback is mounted. The adapter renders nothing for the fallback part while
   * this is `false`: while the image is loaded, and while the fallback's delay has not run out
   * (unless the image has failed).
   */
  isFallbackVisible: (options?: AvatarFallbackOptions) => boolean;
  /** Props of the root `<span>`. */
  getRootProps: () => T["element"];
  /**
   * Props of the `<img>`: `src`, `hidden` until the image has loaded, and the status. `src` is
   * passed in because it belongs to the image part. The adapter renders the element only while
   * it has a `src`.
   */
  getImageProps: (options?: AvatarImageOptions) => T["element"];
  /** Props of the fallback `<span>`. */
  getFallbackProps: () => T["element"];
}

/** The id of every avatar part, generated from `props.id` and merged with `props.ids`. */
export function getAvatarIds(props: {
  id?: string;
  ids?: Partial<Record<AvatarPart, string>>;
}): Record<AvatarPart, string> {
  return { ...createIds(props.id ?? "avatar", avatarAnatomy.parts), ...props.ids };
}

/**
 * Connects an avatar service to framework props. The image is hidden until it has loaded and
 * the fallback is mounted until then; `trackAvatarImage` feeds the status from the element.
 *
 * @example
 * ```ts
 * const api = connectAvatar(service, normalizeProps);
 * api.getImageProps({ src: "/me.png" }); // { src: "/me.png", hidden: true, "data-state": "loading", … }
 * ```
 */
export function connectAvatar<T extends PropTypes>(
  service: AvatarService,
  normalize: NormalizeProps<T>,
): AvatarApi<T> {
  const { context, props } = service.getSnapshot();
  const ids = getAvatarIds(props);

  return {
    status: context.status,
    isFallbackVisible: (options) => isAvatarFallbackVisible(context, options),
    getRootProps: () =>
      normalize.element({
        ...avatarAnatomy.root.attrs(),
        id: ids.root,
        "data-state": context.status,
        ref: service.ref("root"),
      }),
    getImageProps: ({ src } = {}) => {
      const status = getAvatarImageStatus(context, src);
      return normalize.element({
        ...avatarAnatomy.image.attrs(),
        id: ids.image,
        src: hasAvatarSource(src) ? src : undefined,
        // Hidden, not unmounted, until it has loaded: the browser keeps loading a `hidden`
        // image, and a broken-image icon never shows after an error.
        hidden: status === "loaded" ? undefined : true,
        "data-state": status,
        ref: service.ref("image"),
      });
    },
    getFallbackProps: () =>
      normalize.element({
        ...avatarAnatomy.fallback.attrs(),
        id: ids.fallback,
        "data-state": context.status,
        ref: service.ref("fallback"),
      }),
  };
}
