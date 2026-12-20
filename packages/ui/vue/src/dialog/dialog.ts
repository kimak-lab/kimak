import {
  DialogClose,
  DialogContent as DialogContentPart,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  type DialogOverlayProps,
} from "@kimak/headless-vue/dialog";
import { defineComponent, h, type PropType, type VNode } from "vue";

export type { DialogRootProps as DialogProps } from "@kimak/headless-vue/dialog";

/** Props of {@link DialogContent}. Other attributes go to the content element. */
export interface DialogContentProps {
  /**
   * Renders a close button in the corner of the content. It is empty, so the recipe draws a
   * cross in it, and its accessible name is `closeLabel`.
   * @default true
   */
  showCloseButton?: boolean;
  /**
   * The accessible name of the corner close button.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the backdrop element, which a non-modal dialog does not render. */
  overlayProps?: Omit<DialogOverlayProps, "forceMount"> & Record<string, unknown>;
  /**
   * Keep the overlay and the content mounted while closed.
   * @default false
   */
  forceMount?: boolean;
  /**
   * Host tag of the content element.
   * @default "div"
   */
  as?: string;
}

/**
 * The dialog panel with its plumbing: a portal, the overlay, the `role="dialog"` content, and a
 * close button in the corner after the children. The overlay renders only while the dialog is
 * modal, so `modal: false` leaves the page visible and usable. Attributes other than the props
 * listed go to the content.
 */
export const DialogContent = defineComponent({
  name: "KimakDialogContentSugar",
  inheritAttrs: false,
  props: {
    showCloseButton: { type: Boolean, default: true },
    closeLabel: { type: String, default: "Close" },
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    overlayProps: Object as PropType<DialogContentProps["overlayProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(DialogPortal, { container: props.container }, () => [
        h(DialogOverlay, { forceMount: props.forceMount, ...props.overlayProps }),
        h(DialogContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, () => [
          slots.default?.(),
          props.showCloseButton ? h(DialogClose, { "aria-label": props.closeLabel }) : null,
        ]),
      ]);
  },
});

/**
 * The dialog root: owns the open state and provides it to the parts. Supports `v-model:open`.
 * A copy of the headless `DialogRoot`, so the static members below do not leak onto the
 * headless component.
 *
 * The flat parts (`DialogTrigger`, `DialogContent`, …) are the primary API; `Dialog.Trigger` and
 * the other static members are the same components.
 *
 * @example
 * ```ts
 * h(Dialog, null, () => [
 *   h(DialogTrigger, null, () => "Edit profile"),
 *   h(DialogContent, null, () => [
 *     h(DialogHeader, null, () => [h(DialogTitle, null, () => "Edit profile")]),
 *     h(DialogFooter, null, () => [h(DialogClose, null, () => "Cancel")]),
 *   ]),
 * ]);
 * ```
 */
export const Dialog = Object.assign({ ...DialogRoot, name: "KimakDialog" } as typeof DialogRoot, {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
});

export { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger };
