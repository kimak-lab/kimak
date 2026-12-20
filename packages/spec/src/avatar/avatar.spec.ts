import type { ComponentSpec } from "../types.js";
import { avatarAria, avatarKeyboard } from "./avatar.a11y.js";
import type { AvatarPart } from "./avatar.anatomy.js";
import { avatarLook } from "./avatar.look.js";
import { avatarParts } from "./avatar.parts.js";
import type { AvatarEvents, AvatarProps } from "./avatar.types.js";

/** The full contract of the avatar. */
export const avatarSpec = {
  name: "avatar",
  kind: "machine",
  description:
    "A picture that stands for a person or a thing, with a fallback (initials or an icon) while the picture is loading or when it fails. The machine tracks the loading status of the image; the fallback can wait a moment before it shows so a fast image does not flash it.",
  parts: avatarParts,
  props: {
    id: {
      type: "string",
      description:
        "The id of the root element. Every other part derives its id from it as `<id>:<part>`. Generated when omitted.",
    },
    ids: {
      type: "Partial<Record<AvatarPart, string>>",
      description: "Overrides generated ids for individual parts.",
    },
  },
  events: {
    onStatusChange: {
      payload: '"idle" | "loading" | "loaded" | "error"',
      description:
        "Fired once each time the loading status of the image changes. It does not fire for the status the avatar starts with, `idle`.",
    },
  },
  keyboard: avatarKeyboard,
  aria: avatarAria,
  look: avatarLook,
} as const satisfies ComponentSpec<AvatarPart, keyof AvatarProps, keyof AvatarEvents>;
