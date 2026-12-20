import type { CommonProps } from "../types.js";
import type { SheetPart } from "./sheet.anatomy.js";

/** Props of the sheet machine. They are the dialog's. */
export interface SheetProps extends CommonProps {
  /** Overrides generated ids for individual parts. */
  ids?: Partial<Record<SheetPart, string>>;
  /** Controlled open state. Pair with `onOpenChange`. */
  open?: boolean;
  /**
   * Initial open state when uncontrolled.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Whether the sheet blocks the rest of the page. A modal sheet traps focus, locks the page
   * scroll, and makes everything outside the content inert. With `false` it does none of the three,
   * renders no overlay, and the page behind it stays usable. The three behaviors are read when the
   * sheet opens; the overlay follows the prop.
   * @default true
   */
  modal?: boolean;
  /**
   * Close when Escape is pressed.
   * @default true
   */
  closeOnEscape?: boolean;
  /**
   * Close on a pointer down or a focus move outside the content and the trigger.
   * @default true
   */
  closeOnInteractOutside?: boolean;
  /**
   * Returns the element that takes focus when the sheet opens. By default focus goes to the
   * first tabbable element inside the content, else to the content itself. Returning `null`
   * falls back to the default.
   */
  initialFocus?: () => HTMLElement | null;
  /**
   * Returns the element that takes focus when the sheet closes. By default focus returns to
   * the trigger. Returning `null` falls back to the default.
   */
  finalFocus?: () => HTMLElement | null;
}

/** Event callback props of the sheet machine. */
export interface SheetEvents {
  /** Fired when the sheet requests an open state change. */
  onOpenChange?: (open: boolean) => void;
}
