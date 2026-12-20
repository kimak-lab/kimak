import type { AvatarStatus } from "@kimak/spec";
import { createService, type Service } from "../machine.js";
import {
  avatarDefaults,
  type AvatarContext,
  type AvatarEvent,
  type AvatarFallbackOptions,
  type AvatarProps,
} from "./avatar.types.js";

/** A running avatar machine. */
export type AvatarService = Service<AvatarContext, AvatarProps, AvatarEvent>;

/** Whether `src` is something the browser can load: a string that is not empty. */
export function hasAvatarSource(src: string | undefined): src is string {
  return typeof src === "string" && src !== "";
}

/**
 * The status of the image part for the `src` it renders now. Without a `src` it is `idle`; for a
 * `src` the machine has not been told about yet (the first render, a render right after `src`
 * changed) it is `loading`, because the browser has just been asked to load it.
 */
export function getAvatarImageStatus(
  context: AvatarContext,
  src: string | undefined,
): AvatarStatus {
  if (!hasAvatarSource(src)) return "idle";
  return context.src === src ? context.status : "loading";
}

/**
 * Whether the fallback is mounted: while the image is not loaded, and either the image has
 * failed (no point in waiting), the delay is 0, or the delay has run out.
 */
export function isAvatarFallbackVisible(
  context: AvatarContext,
  { delayMs = avatarDefaults.delayMs }: AvatarFallbackOptions = {},
): boolean {
  if (context.status === "loaded") return false;
  return context.status === "error" || !(delayMs > 0) || context.fallbackElapsed;
}

/**
 * Creates the avatar machine. It holds the loading status of the image and whether the
 * fallback's delay has run out, and reports status changes through `onStatusChange`. It never
 * touches the DOM: `trackAvatarImage` listens to the image and `trackAvatarFallback` runs the
 * delay.
 *
 * @example
 * ```ts
 * const service = createAvatarMachine({ id: "user", onStatusChange: console.log });
 * service.send({ type: "IMAGE_SOURCE", src: "/me.png", status: "loading" });
 * ```
 */
export function createAvatarMachine(props: AvatarProps = {}): AvatarService {
  return createService<AvatarContext, AvatarProps, AvatarEvent>({
    props,
    context: () => ({ src: undefined, status: "idle", fallbackElapsed: false }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "IMAGE_SOURCE": {
          if (context.src === event.src && context.status === event.status) return context;
          if (context.status !== event.status) currentProps.onStatusChange?.(event.status);
          return { ...context, src: event.src, status: event.status };
        }
        case "IMAGE_RESULT": {
          if (context.src !== event.src || context.status === event.status) return context;
          currentProps.onStatusChange?.(event.status);
          return { ...context, status: event.status };
        }
        case "FALLBACK_DELAY":
          return context.fallbackElapsed === event.elapsed
            ? context
            : { ...context, fallbackElapsed: event.elapsed };
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
