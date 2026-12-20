import type { AvatarStatus } from "@kimak/spec";
import { createTimer } from "../platform/timer.js";
import { hasAvatarSource, type AvatarService } from "./avatar.machine.js";

/**
 * What an `<img>` is doing right now. `complete` is `true` for an image that finished loading
 * and for one that failed; only a loaded image has a width.
 */
function readImageStatus(image: HTMLImageElement): AvatarStatus {
  if (!image.complete) return "loading";
  return image.naturalWidth > 0 ? "loaded" : "error";
}

/**
 * Feeds the loading status of the avatar's image to the machine. Run it while the image part is
 * mounted, and run it again whenever `src` changes (it is its restart key): the cleanup of the
 * previous run removes the listeners, so a late `load` of the old picture cannot reach the new
 * status.
 *
 * Without a `src` it reports `idle`. With one it reports the status of the element at that
 * moment, so an image that finished before the listeners existed (server rendering then
 * hydration, a cached image) ends up `loaded` or `error` and never sits in `loading`, then
 * follows the element's `load` and `error` events. Native listeners are used instead of the
 * framework's `onLoad` / `onError` props: it is the same code in every adapter, and the status
 * check and the listeners are set up together.
 *
 * `loaded` with a `naturalWidth` of 0 is read as an error: browsers report a broken image that
 * way. An SVG without an intrinsic size can look the same in some browsers.
 *
 * @param src - The `src` the image part renders.
 * @returns A cleanup function that removes the listeners.
 *
 * @example
 * ```ts
 * const stop = trackAvatarImage(service, "/me.png");
 * ```
 */
export function trackAvatarImage(service: AvatarService, src: string | undefined): () => void {
  const image = hasAvatarSource(src)
    ? (service.refs.image as HTMLImageElement | null | undefined)
    : undefined;

  if (!hasAvatarSource(src) || !image) {
    service.send({
      type: "IMAGE_SOURCE",
      src: hasAvatarSource(src) ? src : undefined,
      status: hasAvatarSource(src) ? "loading" : "idle",
    });
    return () => {};
  }

  const onLoad = () => service.send({ type: "IMAGE_RESULT", src, status: "loaded" });
  const onError = () => service.send({ type: "IMAGE_RESULT", src, status: "error" });
  // Listeners first, then the read: a `load` between the two would be missed the other way round.
  image.addEventListener("load", onLoad);
  image.addEventListener("error", onError);
  service.send({ type: "IMAGE_SOURCE", src, status: readImageStatus(image) });

  return () => {
    image.removeEventListener("load", onLoad);
    image.removeEventListener("error", onError);
  };
}

/**
 * Runs the fallback's delay. Run it while the fallback part is mounted (the part itself may
 * render nothing during the delay), and run it again when `delayMs` changes. After `delayMs`
 * the machine shows the fallback, unless the image has loaded by then. A `delayMs` of 0 or less
 * starts no timer: the fallback shows at once.
 *
 * @param delayMs - How long to wait before the fallback shows.
 * @returns A cleanup function that stops the timer.
 *
 * @example
 * ```ts
 * const stop = trackAvatarFallback(service, 600);
 * ```
 */
export function trackAvatarFallback(service: AvatarService, delayMs = 0): () => void {
  if (!(delayMs > 0)) return () => {};
  service.send({ type: "FALLBACK_DELAY", elapsed: false });
  const timer = createTimer(delayMs, () => {
    service.send({ type: "FALLBACK_DELAY", elapsed: true });
  });
  timer.start();
  return () => {
    timer.stop();
  };
}
