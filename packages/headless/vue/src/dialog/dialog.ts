import {
  connectDialog,
  createDialogMachine,
  machinePropKeys,
  splitProps,
  trackDialog,
  type Direction,
  type DialogApi,
  type DialogProps as CoreDialogProps,
  type DialogService,
} from "@kimak/core";
import { dialogSpec } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import {
  createPartContext,
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { Portal } from "../portal.js";
import { useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useTrackWhile } from "../use-track-while.js";

/** Props of {@link DialogRoot}: the dialog machine props. Supports `v-model:open`. */
export interface DialogRootProps extends CoreDialogProps {}

/** Props of {@link DialogTrigger}. Its default tag is `button`. */
export interface DialogTriggerProps extends PartProps {}

/** Props of {@link DialogPortal}. */
export interface DialogPortalProps {
  /**
   * The element to render into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Props of {@link DialogOverlay}. Its default tag is `div`. */
export interface DialogOverlayProps extends PresencePartProps {}

/** Props of {@link DialogContent}. Its default tag is `div`. */
export interface DialogContentProps extends PresencePartProps {}

/** Props of {@link DialogHeader}. Its default tag is `div`. */
export interface DialogHeaderProps extends PartProps {}

/** Props of {@link DialogTitle}. Its default tag is `h2`. */
export interface DialogTitleProps extends PartProps {}

/** Props of {@link DialogDescription}. Its default tag is `p`. */
export interface DialogDescriptionProps extends PartProps {}

/** Props of {@link DialogFooter}. Its default tag is `div`. */
export interface DialogFooterProps extends PartProps {}

/** Props of {@link DialogClose}. Its default tag is `button`. */
export interface DialogCloseProps extends PartProps {}

interface DialogContext {
  getApi: () => DialogApi<VuePropTypes>;
  service: DialogService;
}

const DIALOG_MACHINE_KEYS = machinePropKeys(dialogSpec);

const [provideDialogContext, useDialogContext] = createPartContext<DialogContext>("Dialog");

/**
 * Reads the dialog api from inside `DialogRoot`, for example to close the dialog from custom
 * content. Returns a getter, so a read in a render function stays reactive.
 *
 * @example
 * ```ts
 * const getDialog = useDialog();
 * const close = () => getDialog().setOpen(false);
 * ```
 */
export function useDialog(): () => DialogApi<VuePropTypes> {
  return useDialogContext().getApi;
}

/**
 * Returns the service of the nearest {@link DialogRoot}, for a component built on the dialog
 * machine (Alert Dialog, Sheet) that connects it under its own variant. Most code wants
 * {@link useDialog}.
 *
 * @example
 * ```ts
 * const service = useDialogService();
 * const getApi = () => connectDialog(service, normalizeProps, alertDialogVariant);
 * ```
 */
export function useDialogService(): DialogService {
  return useDialogContext().service;
}

/**
 * Owns the dialog state and provides it to the parts. It renders no element of its own.
 * Supports `v-model:open` next to `onOpenChange`.
 */
export const DialogRoot = defineComponent({
  name: "KimakDialogRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreDialogProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    modal: optionalBoolean,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    initialFocus: Function as PropType<CoreDialogProps["initialFocus"]>,
    finalFocus: Function as PropType<CoreDialogProps["finalFocus"]>,
    onOpenChange: Function as PropType<CoreDialogProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreDialogProps["getRootNode"]>,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createDialogMachine, () => {
      const [machineProps] = splitProps(props, DIALOG_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        onOpenChange: (open: boolean) => {
          emit("update:open", open);
          props.onOpenChange?.(open);
        },
      };
    });

    const getApi = () => connectDialog(service, normalizeProps);
    provideDialogContext({ getApi, service });

    return (): VNode[] | undefined => slots.default?.();
  },
});

/** The button that opens the dialog. */
export const DialogTrigger = defineComponent({
  name: "KimakDialogTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    return (): VNode =>
      h(props.as ?? "button", mergeProps(getApi().getTriggerProps(), attrs), slots.default?.());
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the overlay and the
 * content escape clipping and stacking ancestors. Renders nothing on the server and in the first
 * client render.
 */
export const DialogPortal = defineComponent({
  name: "KimakDialogPortal",
  props: {
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
  },
  setup(props, { slots }) {
    return (): VNode => h(Portal, { container: props.container }, slots);
  },
});

/**
 * The backdrop behind the content. Mounted while open and until its exit animation finishes.
 */
export const DialogOverlay = defineComponent({
  name: "KimakDialogOverlay",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getOverlayProps(), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * The dialog panel (`role="dialog"`), labelled by {@link DialogTitle} and described by
 * {@link DialogDescription}. While open it runs the dialog effects (dismissal, focus, and for a
 * modal dialog the scroll lock and the inert page); it stays mounted while closing until its
 * exit animation finishes.
 */
export const DialogContent = defineComponent({
  name: "KimakDialogContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi, service } = useDialogContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Runs while open only. During the exit animation the dialog is already closed, so the page
    // is usable again and focus has returned.
    useTrackWhile(() => getApi().open, service, trackDialog);

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getContentProps(), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});

/** The element that groups the title and the description. It only lays them out. */
export const DialogHeader = defineComponent({
  name: "KimakDialogHeader",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getHeaderProps(), attrs), slots.default?.());
  },
});

/** The heading that names the dialog. The content is labelled by it while it is rendered. */
export const DialogTitle = defineComponent({
  name: "KimakDialogTitle",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    return (): VNode =>
      h(props.as ?? "h2", mergeProps(getApi().getTitleProps(), attrs), slots.default?.());
  },
});

/** Text that describes the dialog. The content is described by it while it is rendered. */
export const DialogDescription = defineComponent({
  name: "KimakDialogDescription",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    return (): VNode =>
      h(props.as ?? "p", mergeProps(getApi().getDescriptionProps(), attrs), slots.default?.());
  },
});

/** The element that groups the actions of the dialog. It only lays them out. */
export const DialogFooter = defineComponent({
  name: "KimakDialogFooter",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getFooterProps(), attrs), slots.default?.());
  },
});

/** A button inside the content that closes the dialog and returns focus. */
export const DialogClose = defineComponent({
  name: "KimakDialogClose",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useDialogContext();
    return (): VNode =>
      h(props.as ?? "button", mergeProps(getApi().getCloseProps(), attrs), slots.default?.());
  },
});
