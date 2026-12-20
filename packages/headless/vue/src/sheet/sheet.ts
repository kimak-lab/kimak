import {
  sheetVariant,
  type Direction,
  type SheetApi,
  type SheetProps as CoreSheetProps,
} from "@kimak/core";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  useDialog,
  type DialogCloseProps,
  type DialogContentProps,
  type DialogDescriptionProps,
  type DialogFooterProps,
  type DialogHeaderProps,
  type DialogOverlayProps,
  type DialogPortalProps,
  type DialogTitleProps,
  type DialogTriggerProps,
} from "../dialog/dialog.js";
import type { VuePropTypes } from "../normalize-props.js";
import { optionalBoolean, partProps, presencePartProps } from "../part.js";

// The sheet is the dialog machine and the dialog parts under the `sheet` scope. Each part
// forwards to its dialog part, which reads the variant from the root. The edge the sheet is
// attached to (`data-side`) is look, so the sugar writes it and nothing here knows about it.

/**
 * Returns a getter for the api of the nearest {@link SheetRoot} (`open`, `setOpen`, and the part
 * prop getters). A read in a render function stays reactive.
 *
 * @example
 * ```ts
 * const getSheet = useSheet();
 * const close = () => getSheet().setOpen(false);
 * ```
 */
export function useSheet(): () => SheetApi<VuePropTypes> {
  return useDialog();
}

/** Props of {@link SheetRoot}: the sheet machine props. Supports `v-model:open`. */
export interface SheetRootProps extends CoreSheetProps {}

/** Props of {@link SheetTrigger}. Its default tag is `button`. */
export interface SheetTriggerProps extends DialogTriggerProps {}

/** Props of {@link SheetPortal}. */
export interface SheetPortalProps extends DialogPortalProps {}

/** Props of {@link SheetOverlay}. Its default tag is `div`. */
export interface SheetOverlayProps extends DialogOverlayProps {}

/** Props of {@link SheetContent}. Its default tag is `div`. */
export interface SheetContentProps extends DialogContentProps {}

/** Props of {@link SheetHeader}. Its default tag is `div`. */
export interface SheetHeaderProps extends DialogHeaderProps {}

/** Props of {@link SheetTitle}. Its default tag is `h2`. */
export interface SheetTitleProps extends DialogTitleProps {}

/** Props of {@link SheetDescription}. Its default tag is `p`. */
export interface SheetDescriptionProps extends DialogDescriptionProps {}

/** Props of {@link SheetFooter}. Its default tag is `div`. */
export interface SheetFooterProps extends DialogFooterProps {}

/** Props of {@link SheetClose}. Its default tag is `button`. */
export interface SheetCloseProps extends DialogCloseProps {}

/**
 * Owns the sheet state and provides it to the parts. It renders no element of its own. Supports
 * `v-model:open` next to `onOpenChange`.
 */
export const SheetRoot = defineComponent({
  name: "KimakSheetRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreSheetProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    modal: optionalBoolean,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    initialFocus: Function as PropType<CoreSheetProps["initialFocus"]>,
    finalFocus: Function as PropType<CoreSheetProps["finalFocus"]>,
    onOpenChange: Function as PropType<CoreSheetProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreSheetProps["getRootNode"]>,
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
          variant: sheetVariant,
          "onUpdate:open": (open: boolean) => emit("update:open", open),
        },
        slots,
      );
  },
});

/** The button that opens the sheet. */
export const SheetTrigger = defineComponent({
  name: "KimakSheetTrigger",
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
export const SheetPortal = defineComponent({
  name: "KimakSheetPortal",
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
export const SheetOverlay = defineComponent({
  name: "KimakSheetOverlay",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DialogOverlay, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/**
 * The sheet panel (`role="dialog"`), labelled by {@link SheetTitle} and described by
 * {@link SheetDescription}. While open it runs the sheet effects (dismissal, focus, and for a
 * modal sheet the scroll lock and the inert page); it stays mounted while closing until its
 * exit animation finishes.
 */
export const SheetContent = defineComponent({
  name: "KimakSheetContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DialogContent, { ...attrs, as: props.as, forceMount: props.forceMount }, slots);
  },
});

/** The element that groups the title and the description. It only lays them out. */
export const SheetHeader = defineComponent({
  name: "KimakSheetHeader",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogHeader, { ...attrs, as: props.as }, slots);
  },
});

/** The heading that names the sheet. The content is labelled by it while it is rendered. */
export const SheetTitle = defineComponent({
  name: "KimakSheetTitle",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogTitle, { ...attrs, as: props.as }, slots);
  },
});

/** Text that describes the sheet. The content is described by it while it is rendered. */
export const SheetDescription = defineComponent({
  name: "KimakSheetDescription",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogDescription, { ...attrs, as: props.as }, slots);
  },
});

/** The element that groups the actions of the sheet. It only lays them out. */
export const SheetFooter = defineComponent({
  name: "KimakSheetFooter",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogFooter, { ...attrs, as: props.as }, slots);
  },
});

/** A button inside the content that closes the sheet and returns focus. */
export const SheetClose = defineComponent({
  name: "KimakSheetClose",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    return (): VNode => h(DialogClose, { ...attrs, as: props.as }, slots);
  },
});
