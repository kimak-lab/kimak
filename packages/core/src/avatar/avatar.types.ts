import type { AvatarEvents, AvatarProps as AvatarSpecProps, AvatarStatus } from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { AvatarStatus } from "@kimak/spec";

/** The props of the avatar machine: the spec props, `onStatusChange`, and `getRootNode`. */
export interface AvatarProps extends AvatarSpecProps, AvatarEvents, CommonProps {}

/** The state of the avatar machine. */
export interface AvatarContext {
  /**
   * The `src` the image part last reported through `trackAvatarImage`. `status` belongs to it.
   * It is `undefined` until the image part has mounted, and while the image has no `src`.
   */
  src: string | undefined;
  /** The loading status of `src`. The parts that do not know the `src` (root, fallback) read it. */
  status: AvatarStatus;
  /** The fallback's delay has run out. Only meaningful while `delayMs` is above 0. */
  fallbackElapsed: boolean;
}

/** An event of the avatar machine. All of them come from `trackAvatarImage` and `trackAvatarFallback`. */
export type AvatarEvent =
  /**
   * The image part mounted, or its `src` changed. Carries the status read from the element at
   * that moment, so an image that finished loading before the listeners were attached (server
   * rendering then hydration, a cached image) skips `loading`.
   */
  | { type: "IMAGE_SOURCE"; src: string | undefined; status: AvatarStatus }
  /** The browser finished loading `src`, or failed to. Ignored when `src` is no longer current. */
  | { type: "IMAGE_RESULT"; src: string; status: "loaded" | "error" }
  /** The fallback's delay started over (`false`) or ran out (`true`). */
  | { type: "FALLBACK_DELAY"; elapsed: boolean };

/** The options `getImageProps()` takes. */
export interface AvatarImageOptions {
  /**
   * The `src` the image part renders. It is passed here, not read from the machine, so the
   * first render and server rendering already know the image is loading.
   */
  src?: string | undefined;
}

/** The options `isFallbackVisible()` takes. */
export interface AvatarFallbackOptions {
  /**
   * How long to wait, in ms, before the fallback shows.
   * @default 0
   */
  delayMs?: number | undefined;
}

/** The defaults of the avatar props. */
export const avatarDefaults = {
  delayMs: 0,
} as const;
