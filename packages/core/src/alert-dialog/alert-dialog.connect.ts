import { alertDialogAnatomy, type AlertDialogPart } from "@kimak/spec";
import { connectDialog, type DialogApi } from "../dialog/dialog.connect.js";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds } from "../platform/ids.js";
import type { AlertDialogService } from "./alert-dialog.machine.js";
import { alertDialogVariant } from "./alert-dialog.variant.js";

/**
 * What `connectAlertDialog()` returns: the dialog api under the alert dialog variant, with the
 * dialog's `getCloseProps` replaced by `getCancelProps` and `getActionProps`.
 */
export interface AlertDialogApi<T extends PropTypes = DictPropTypes> extends Omit<
  DialogApi<T>,
  "getCloseProps"
> {
  /**
   * Props of the cancel button: closes the alert dialog and registers the button, so focus
   * starts on it.
   */
  getCancelProps: () => T["button"];
  /**
   * Props of the action button: closes the alert dialog too. The consumer's own `onClick` runs
   * the action; a consumer that must keep the alert dialog open (a request is running)
   * controls `open`.
   */
  getActionProps: () => T["button"];
}

/**
 * The id of every alert dialog part. There is no root element, so each id is `<id>:<part>`,
 * unless `ids` overrides it. The id defaults to `"alert-dialog"`.
 *
 * @example
 * ```ts
 * getAlertDialogIds({ id: "delete" }).cancel; // "delete:cancel"
 * ```
 */
export function getAlertDialogIds(props: {
  id?: string;
  ids?: Partial<Record<string, string>>;
}): Record<AlertDialogPart, string> {
  return {
    ...createIds(props.id ?? alertDialogAnatomy.name, alertDialogAnatomy.parts),
    ...props.ids,
  } as Record<AlertDialogPart, string>;
}

/**
 * Turns an alert dialog service into the props of its parts: the dialog's, emitted under the
 * `alert-dialog` scope with `role="alertdialog"`, plus the cancel and the action button.
 *
 * @example
 * ```ts
 * const api = connectAlertDialog(service, normalizeProps);
 * const cancelProps = api.getCancelProps();
 * ```
 */
export function connectAlertDialog<T extends PropTypes>(
  service: AlertDialogService,
  normalize: NormalizeProps<T>,
): AlertDialogApi<T> {
  const dialog = connectDialog(service, normalize, alertDialogVariant);
  const ids = getAlertDialogIds(service.getSnapshot().props);
  const close = () => {
    service.send({ type: "CLOSE" });
  };

  return {
    open: dialog.open,
    modal: dialog.modal,
    setOpen: dialog.setOpen,
    getTriggerProps: dialog.getTriggerProps,
    getOverlayProps: dialog.getOverlayProps,
    getContentProps: dialog.getContentProps,
    getHeaderProps: dialog.getHeaderProps,
    getTitleProps: dialog.getTitleProps,
    getDescriptionProps: dialog.getDescriptionProps,
    getFooterProps: dialog.getFooterProps,
    // Built here and not from `dialog.getCloseProps()`: `normalize` has already remapped that
    // bag, so a `ref` added to it would skip the adapter's remapping.
    getCancelProps: () =>
      normalize.button({
        ...alertDialogAnatomy.cancel.attrs(),
        id: ids.cancel,
        type: "button",
        ref: service.ref("cancel"),
        onClick: close,
      }),
    getActionProps: () =>
      normalize.button({
        ...alertDialogAnatomy.action.attrs(),
        id: ids.action,
        type: "button",
        onClick: close,
      }),
  };
}
