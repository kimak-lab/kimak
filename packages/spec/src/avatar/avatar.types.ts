import type { AvatarPart } from "./avatar.anatomy.js";
import type { AvatarStatus } from "./avatar.parts.js";

/** The props of the avatar machine. */
export interface AvatarProps {
  /**
   * The id of the root element. Every other part derives its id from it as `<id>:<part>`.
   * Generated when omitted.
   */
  id?: string;
  /** Overrides generated ids for individual parts. The `root` id is the element's own `id`. */
  ids?: Partial<Record<AvatarPart, string>>;
}

/** The event callbacks of the avatar machine. */
export interface AvatarEvents {
  /**
   * Fired once each time the loading status of the image changes. It does not fire for the
   * status the avatar starts with, `idle`.
   */
  onStatusChange?: (status: AvatarStatus) => void;
}
