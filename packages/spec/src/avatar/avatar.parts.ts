import type { PartContract, PropContract } from "../types.js";
import type { AvatarPart } from "./avatar.anatomy.js";

/**
 * Every loading status of the avatar's image, and so every value of `data-state` on its parts:
 * `idle` while there is no `src`, `loading` from the moment a `src` is set, then `loaded` or
 * `error` when the browser has finished with it.
 */
export const avatarStatuses = ["idle", "loading", "loaded", "error"] as const;

/** The loading status of the avatar's image, written to `data-state`. */
export type AvatarStatus = (typeof avatarStatuses)[number];

const src = {
  type: "string",
  description:
    "The URL of the picture. While it is missing or empty the part renders nothing, the status is `idle`, and the fallback shows. A new `src` starts loading again.",
} as const satisfies PropContract;

const alt = {
  type: "string",
  description:
    'The accessible name of the avatar. Pass the name of the person or thing when the picture means something; pass an empty string (`alt=""`) when it is decoration because the name is already written next to it. A screen reader reads it only once the image has loaded.',
  required: true,
} as const satisfies PropContract;

const delayMs = {
  type: "number",
  description:
    "How long to wait, in milliseconds, before the fallback shows, so a picture that loads quickly does not flash it. The wait starts when the fallback mounts and runs once: it does not start again when the status or the `src` changes, so remount the avatar to wait again. It does not apply when the image has failed: the fallback shows at once. Server-rendered HTML has no fallback while this is above 0.",
  default: "0",
} as const satisfies PropContract;

/** The part contracts of the avatar. */
export const avatarParts = {
  root: {
    slot: "root",
    tag: "span",
    description:
      "The circle that clips its children. It has no role and is not focusable; its `data-state` is the status of the image.",
    dataAttrs: ["data-state"],
    dataStates: avatarStatuses,
  },
  image: {
    slot: "image",
    tag: "img",
    description:
      "The picture. It renders as soon as it has a `src`, so the browser loads it and server-rendered HTML contains it, and it has the `hidden` attribute until it has loaded. It keeps `hidden` when loading fails. Other native `<img>` attributes (`srcset`, `sizes`, `loading`, `crossorigin`, `referrerpolicy`, …) pass through.",
    dataAttrs: ["data-state"],
    dataStates: avatarStatuses,
    props: { src, alt },
  },
  fallback: {
    slot: "fallback",
    tag: "span",
    description:
      "What stands for the picture while it is not available: initials or an icon. It is mounted while the status is not `loaded` (after `delayMs`), and unmounts when the image has loaded.",
    dataAttrs: ["data-state"],
    dataStates: avatarStatuses,
    props: { delayMs },
  },
} as const satisfies Record<AvatarPart, PartContract<AvatarPart>>;
