import { dialogAnatomy, type AnatomyPartAttrs, type DialogPart } from "@kimak/spec";
import type { DialogService } from "./dialog.machine.js";
import { dialogDefaults, type DialogDefaults, type DialogProps } from "./dialog.types.js";

/**
 * Any anatomy that has the dialog's parts, each with `attrs()`. The anatomy of a component built
 * on the dialog (Alert Dialog, Sheet) satisfies it, and it may have more parts.
 */
export type DialogAnatomyLike = Record<DialogPart, { attrs: () => AnatomyPartAttrs }>;

/**
 * What a component built on the dialog machine changes: the anatomy its parts are emitted under,
 * the role of the content, the defaults of the behavior props, and the element that takes focus
 * first. Pass it to `connectDialog()`, `getDialogIds()`, and `trackDialog()`; the machine itself
 * is shared.
 */
export interface DialogVariant {
  /** The anatomy the parts are emitted under. It must have the dialog's part names. */
  anatomy: DialogAnatomyLike;
  /** The role of the content. */
  role: "dialog" | "alertdialog";
  /** Behavior defaults that differ from the dialog's (an alert dialog does not close on a press outside). */
  defaults?: Partial<DialogDefaults>;
  /** The element that takes focus on open when the consumer sets no `initialFocus` (an alert dialog's cancel button). */
  getInitialFocus?: (service: DialogService) => HTMLElement | null | undefined;
}

/** The variant of the plain dialog: its own anatomy, `role="dialog"`, and the dialog defaults. */
export const dialogVariant: DialogVariant = {
  anatomy: dialogAnatomy,
  role: "dialog",
};

/**
 * Resolves the behavior props of a dialog: the prop when set, else the variant's default, else
 * the dialog's.
 *
 * @example
 * ```ts
 * const { modal, closeOnInteractOutside } = getDialogBehavior(props, alertDialogVariant);
 * ```
 */
export function getDialogBehavior(
  props: Pick<DialogProps, keyof DialogDefaults>,
  variant: DialogVariant = dialogVariant,
): DialogDefaults {
  const defaults = { ...dialogDefaults, ...variant.defaults };
  return {
    modal: props.modal ?? defaults.modal,
    closeOnEscape: props.closeOnEscape ?? defaults.closeOnEscape,
    closeOnInteractOutside: props.closeOnInteractOutside ?? defaults.closeOnInteractOutside,
  };
}
