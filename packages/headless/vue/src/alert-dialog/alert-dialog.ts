import {
  alertDialogVariant,
  connectAlertDialog,
  type AlertDialogApi,
  type AlertDialogProps as CoreAlertDialogProps,
  type Direction,
} from "@kimak/core";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  useDialogService,
  type DialogContentProps,
  type DialogDescriptionProps,
  type DialogFooterProps,
  type DialogHeaderProps,
  type DialogOverlayProps,
  type DialogPortalProps,
  type DialogTitleProps,
  type DialogTriggerProps,
} from "../dialog/dialog.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { optionalBoolean, partProps, presencePartProps, type PartProps } from "../part.js";
import { tracked } from "../use-machine.js";

// The alert dialog is the dialog machine and the dialog parts under another variant. Only the
// root, the action, and the cancel button are written here; every other part forwards to its
// dialog part, which reads the variant from the root.

/**
 * Returns a getter for the api of the nearest {@link AlertDialogRoot} (`open`, `setOpen`, and the
 * part prop getters, including `getCancelProps` and `getActionProps`). A read in a render
 * function stays reactive.
 *
 * @example
 * ```ts
 * const getAlertDialog = useAlertDialog();
 * const state = () => (getAlertDialog().open ? "Waiting for an answer" : "Idle");
 * ```
 */
export function useAlertDialog(): () => AlertDialogApi<VuePropTypes> {
  const service = useDialogService();
  return () => connectAlertDialog(tracked(service), normalizeProps);
}

/**
 * Props of {@link AlertDialogRoot}: the alert dialog machine props. Supports `v-model:open`.
 * There is no `modal`: an alert dialog is always modal.
 */
export interface AlertDialogRootProps extends CoreAlertDialogProps {}

/** Props of {@link AlertDialogTrigger}. Its default tag is `button`. */
export interface AlertDialogTriggerProps extends DialogTriggerProps {}

/** Props of {@link AlertDialogPortal}. */
export interface AlertDialogPortalProps extends DialogPortalProps {}

/** Props of {@link AlertDialogOverlay}. Its default tag is `div`. */
export interface AlertDialogOverlayProps extends DialogOverlayProps {}

/** Props of {@link AlertDialogContent}. Its default tag is `div`. */
export interface AlertDialogContentProps extends DialogContentProps {}

/** Props of {@link AlertDialogHeader}. Its default tag is `div`. */
export interface AlertDialogHeaderProps extends DialogHeaderProps {}

/** Props of {@link AlertDialogTitle}. Its default tag is `h2`. */
export interface AlertDialogTitleProps extends DialogTitleProps {}

/** Props of {@link AlertDialogDescription}. Its default tag is `p`. */
export interface AlertDialogDescriptionProps extends DialogDescriptionProps {}

/** Props of {@link AlertDialogFooter}. Its default tag is `div`. */
export interface AlertDialogFooterProps extends DialogFooterProps {}

/** Props of {@link AlertDialogAction}. Its default tag is `button`. */
export interface AlertDialogActionProps extends PartProps {}

/** Props of {@link AlertDialogCancel}. Its default tag is `button`. */
export interface AlertDialogCancelProps extends PartProps {}

/**
 * Owns the alert dialog state and provides it to the parts. It renders no element of its own.
 * Supports `v-model:open` next to `onOpenChange`.
 *
 * It is a modal dialog with `role="alertdialog"` whose focus starts on the cancel button and
 * which a press outside does not close. It declares only the machine props of the spec, so a
 * `modal` passed from untyped code is dropped: an alert dialog is always modal.
 */
export const AlertDialogRoot = defineComponent({
  name: "KimakAlertDialogRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreAlertDialogProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    initialFocus: Function as PropType<CoreAlertDialogProps["initialFocus"]>,
    finalFocus: Function as PropType<CoreAlertDialogProps["finalFocus"]>,
    onOpenChange: Function as PropType<CoreAlertDialogProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreAlertDialogProps["getRootNode"]>,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    return (): VNode =>
      h(
        DialogRoot,
        {
          ...props,
          variant: alertDialogVariant,
          "onUpdate:open": (open: boolean) => emit("update:open", open),
        },
        slots,
      );
  },
});

/** The button that opens the alert dialog. */
export const AlertDialogTrigger = defineComponent({
  name: "KimakAlertDialogTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogTrigger, { ...attrs, as: props.as }, slots);
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the overlay and the
 * content escape clipping and stacking ancestors. Renders nothing on the server and in the first
 * client render.
 */
export const AlertDialogPortal = defineComponent({
  name: "KimakAlertDialogPortal",
  props: {
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
  },
  setup(props, { slots }) {
    return (): VNode => h(DialogPortal, { container: props.container }, slots);
  },
});

/**
 * The backdrop behind the content. Mounted while open and until its exit animation finishes.
 */
export const AlertDialogOverlay = defineComponent({
  name: "KimakAlertDialogOverlay",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DialogOverlay, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/**
 * The alert dialog panel (`role="alertdialog"`), labelled by {@link AlertDialogTitle} and
 * described by {@link AlertDialogDescription}. While open it runs the alert dialog effects
 * (focus on the cancel button, Escape, the scroll lock, and the inert page); it stays mounted
 * while closing until its exit animation finishes.
 */
export const AlertDialogContent = defineComponent({
  name: "KimakAlertDialogContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DialogContent, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/** The element that groups the title and the description. It only lays them out. */
export const AlertDialogHeader = defineComponent({
  name: "KimakAlertDialogHeader",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogHeader, { ...attrs, as: props.as }, slots);
  },
});

/** The heading that names the alert dialog. An alert dialog needs one. */
export const AlertDialogTitle = defineComponent({
  name: "KimakAlertDialogTitle",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogTitle, { ...attrs, as: props.as }, slots);
  },
});

/** Text that describes the alert dialog. The content is described by it while it is rendered. */
export const AlertDialogDescription = defineComponent({
  name: "KimakAlertDialogDescription",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogDescription, { ...attrs, as: props.as }, slots);
  },
});

/** The element that groups the action and the cancel button. It only lays them out. */
export const AlertDialogFooter = defineComponent({
  name: "KimakAlertDialogFooter",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogFooter, { ...attrs, as: props.as }, slots);
  },
});

/**
 * The button that confirms the decision. A click closes the alert dialog and runs the
 * `onClick` you pass, right after the close is requested. To keep the alert dialog open while
 * the action runs, control `open` and ignore the close request.
 */
export const AlertDialogAction = defineComponent({
  name: "KimakAlertDialogAction",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const service = useDialogService();
    const getApi = () => connectAlertDialog(tracked(service), normalizeProps);
    return (): VNode =>
      h(props.as ?? "button", mergeProps(getApi().getActionProps(), attrs), slots.default?.());
  },
});

/**
 * The button that dismisses the alert dialog without acting. It takes focus when the alert
 * dialog opens, and focus returns to the trigger when it closes.
 */
export const AlertDialogCancel = defineComponent({
  name: "KimakAlertDialogCancel",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const service = useDialogService();
    const getApi = () => connectAlertDialog(tracked(service), normalizeProps);
    return (): VNode =>
      h(props.as ?? "button", mergeProps(getApi().getCancelProps(), attrs), slots.default?.());
  },
});
