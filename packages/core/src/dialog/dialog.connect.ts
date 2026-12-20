import { dialogAnatomy, type DialogPart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds } from "../platform/ids.js";
import { getPresenceState } from "../platform/presence.js";
import { isDialogOpen, type DialogService } from "./dialog.machine.js";
import { dialogVariant, getDialogBehavior, type DialogVariant } from "./dialog.variant.js";

/** What `connectDialog()` returns: the state, `setOpen`, and the props of every part. */
export interface DialogApi<T extends PropTypes = DictPropTypes> {
  /** Whether the dialog is open. */
  open: boolean;
  /**
   * Whether the dialog is modal: the `modal` prop when set, else the variant's default. The
   * overlay part renders only while this is true, because a non-modal dialog leaves the page
   * usable and a backdrop would cover it.
   */
  modal: boolean;
  /** Requests an open state change, through `onOpenChange` when the dialog is controlled. */
  setOpen: (open: boolean) => void;
  getTriggerProps: () => T["button"];
  getOverlayProps: () => T["element"];
  getContentProps: () => T["element"];
  getHeaderProps: () => T["element"];
  getTitleProps: () => T["element"];
  getDescriptionProps: () => T["element"];
  getFooterProps: () => T["element"];
  getCloseProps: () => T["button"];
}

/**
 * The id of every dialog part. There is no root element, so each id is `<id>:<part>`, unless
 * `ids` overrides it. The id defaults to the variant's `data-scope` (`"dialog"`).
 *
 * @example
 * ```ts
 * getDialogIds({ id: "settings" }).content; // "settings:content"
 * ```
 */
export function getDialogIds(
  props: { id?: string; ids?: Partial<Record<string, string>> },
  variant: DialogVariant = dialogVariant,
): Record<DialogPart, string> {
  const scope = variant.anatomy.content.attrs()["data-scope"];
  return {
    ...createIds(props.id ?? scope, dialogAnatomy.parts),
    ...props.ids,
  } as Record<DialogPart, string>;
}

/**
 * Turns a dialog service into the props of its parts. Pass a {@link DialogVariant} to emit the
 * parts under another anatomy and role.
 *
 * @example
 * ```ts
 * const api = connectDialog(service, normalizeProps);
 * const contentProps = api.getContentProps();
 * ```
 */
export function connectDialog<T extends PropTypes>(
  service: DialogService,
  normalize: NormalizeProps<T>,
  variant: DialogVariant = dialogVariant,
): DialogApi<T> {
  const { context, props } = service.getSnapshot();
  const open = isDialogOpen(context, props);
  const state = getPresenceState(open);
  const ids = getDialogIds(props, variant);
  const { modal } = getDialogBehavior(props, variant);
  const dir = props.dir ?? "ltr";
  const { anatomy } = variant;

  return {
    open,
    modal,
    setOpen: (next) => {
      service.send({ type: next ? "OPEN" : "CLOSE" });
    },
    getTriggerProps: () =>
      normalize.button({
        ...anatomy.trigger.attrs(),
        id: ids.trigger,
        dir,
        type: "button",
        "data-state": state,
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        // The content mounts after the dialog opens, so the reference waits for it.
        "aria-controls": context.rendered.content ? ids.content : undefined,
        ref: service.ref("trigger"),
        onClick: () => {
          service.send({ type: "TOGGLE" });
        },
      }),
    getOverlayProps: () =>
      normalize.element({
        ...anatomy.overlay.attrs(),
        id: ids.overlay,
        "data-state": state,
        ref: service.ref("overlay"),
      }),
    getContentProps: () =>
      normalize.element({
        ...anatomy.content.attrs(),
        id: ids.content,
        dir,
        role: variant.role,
        tabIndex: -1,
        "data-state": state,
        "aria-modal": modal ? true : undefined,
        // The title and the description are optional: the content references them only while
        // they are in the DOM.
        "aria-labelledby": context.rendered.title ? ids.title : undefined,
        "aria-describedby": context.rendered.description ? ids.description : undefined,
        ref: service.ref("content", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "content", rendered });
        }),
      }),
    getHeaderProps: () =>
      normalize.element({
        ...anatomy.header.attrs(),
        id: ids.header,
      }),
    getTitleProps: () =>
      normalize.element({
        ...anatomy.title.attrs(),
        id: ids.title,
        ref: service.ref("title", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "title", rendered });
        }),
      }),
    getDescriptionProps: () =>
      normalize.element({
        ...anatomy.description.attrs(),
        id: ids.description,
        ref: service.ref("description", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "description", rendered });
        }),
      }),
    getFooterProps: () =>
      normalize.element({
        ...anatomy.footer.attrs(),
        id: ids.footer,
      }),
    getCloseProps: () =>
      normalize.button({
        ...anatomy.close.attrs(),
        id: ids.close,
        type: "button",
        onClick: () => {
          service.send({ type: "CLOSE" });
        },
      }),
  };
}
