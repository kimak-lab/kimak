import type { CommonProps } from "../types.js";
import type { CollapsiblePart } from "./collapsible.anatomy.js";

/** The props of the collapsible machine. */
export interface CollapsibleProps extends CommonProps {
  /**
   * Overrides generated ids for individual parts. The `root` id is the element's own `id`.
   */
  ids?: Partial<Record<CollapsiblePart, string>>;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Stops the user from toggling the collapsible. The trigger becomes natively `disabled`. The
   * state still follows `open` and `setOpen`.
   * @default false
   */
  disabled?: boolean;
}

/** The event callbacks of the collapsible machine. */
export interface CollapsibleEvents {
  /** Fired when the collapsible requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}
