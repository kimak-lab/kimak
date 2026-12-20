import { mergeProps } from "@kimak/headless-vue";
import {
  AlertDialogAction as AlertDialogActionPart,
  AlertDialogCancel as AlertDialogCancelPart,
  AlertDialogContent as AlertDialogContentPart,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
  type AlertDialogActionProps as AlertDialogActionPartProps,
  type AlertDialogCancelProps as AlertDialogCancelPartProps,
  type AlertDialogOverlayProps,
} from "@kimak/headless-vue/alert-dialog";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  alertDialogActionAttrs,
  alertDialogCancelAttrs,
  type ButtonSize,
  type ButtonVariant,
} from "./alert-dialog-attrs.js";

export type { AlertDialogRootProps as AlertDialogProps } from "@kimak/headless-vue/alert-dialog";

/** Props of {@link AlertDialogContent}. Other attributes go to the content element. */
export interface AlertDialogContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the backdrop element. */
  overlayProps?: Omit<AlertDialogOverlayProps, "forceMount"> & Record<string, unknown>;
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
 * The alert dialog panel with its plumbing: a portal, the overlay, and the `role="alertdialog"`
 * content. There is no close button in the corner: the dialog is left through
 * `AlertDialogAction` or `AlertDialogCancel`. Attributes other than the props listed go to the
 * content.
 */
export const AlertDialogContent = defineComponent({
  name: "KimakAlertDialogContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    overlayProps: Object as PropType<AlertDialogContentProps["overlayProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(AlertDialogPortal, { container: props.container }, () => [
        h(AlertDialogOverlay, { forceMount: props.forceMount, ...props.overlayProps }),
        h(
          AlertDialogContentPart,
          { ...attrs, as: props.as, forceMount: props.forceMount },
          slots.default,
        ),
      ]);
  },
});

/** Props of {@link AlertDialogAction}: the headless action props plus the button look props. */
export interface AlertDialogActionProps extends AlertDialogActionPartProps {
  /**
   * The button look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * Omit it for the default look.
   * @default "default"
   */
  variant?: ButtonVariant;
  /**
   * The button size, written as `data-size`. A `data-size` attribute passed directly wins.
   * @default "md"
   */
  size?: ButtonSize;
}

/**
 * The button that confirms the decision, in the Button look (default variant). A click closes
 * the alert dialog and runs your `onClick`. Pass `variant="destructive"` for an action that
 * deletes something.
 *
 * The part keeps its own `data-scope` and `data-slot`; the recipe gives it the Button look,
 * and `variant` and `size` write `data-variant` and `data-size`. Nothing is written when they
 * are omitted.
 */
export const AlertDialogAction = defineComponent({
  name: "KimakAlertDialogActionSugar",
  inheritAttrs: false,
  props: {
    variant: String as PropType<ButtonVariant | undefined>,
    size: String as PropType<ButtonSize | undefined>,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        AlertDialogActionPart,
        mergeProps(alertDialogActionAttrs({ variant: props.variant, size: props.size }), attrs),
        slots,
      );
  },
});

/** Props of {@link AlertDialogCancel}: the headless cancel props plus the button look props. */
export interface AlertDialogCancelProps extends AlertDialogCancelPartProps {
  /**
   * The button look, written as `data-variant`. A `data-variant` attribute passed directly wins.
   * Omit it for the outline look.
   * @default "outline"
   */
  variant?: ButtonVariant;
  /**
   * The button size, written as `data-size`. A `data-size` attribute passed directly wins.
   * @default "md"
   */
  size?: ButtonSize;
}

/**
 * The button that dismisses the alert dialog without acting, in the Button look (outline
 * variant). It takes focus when the alert dialog opens.
 *
 * The part keeps its own `data-scope` and `data-slot`; the recipe gives it the Button look,
 * and `variant` and `size` write `data-variant` and `data-size`. Nothing is written when they
 * are omitted.
 */
export const AlertDialogCancel = defineComponent({
  name: "KimakAlertDialogCancelSugar",
  inheritAttrs: false,
  props: {
    variant: String as PropType<ButtonVariant | undefined>,
    size: String as PropType<ButtonSize | undefined>,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        AlertDialogCancelPart,
        mergeProps(alertDialogCancelAttrs({ variant: props.variant, size: props.size }), attrs),
        slots,
      );
  },
});

/**
 * The alert dialog root: owns the open state and provides it to the parts. Supports
 * `v-model:open`. A copy of the headless `AlertDialogRoot`, so the static members below do not
 * leak onto the headless component.
 *
 * Use it for a decision that interrupts the user. It is modal, focus starts on
 * `AlertDialogCancel`, and a press outside does not close it.
 *
 * The flat parts (`AlertDialogTrigger`, `AlertDialogContent`, …) are the primary API;
 * `AlertDialog.Trigger` and the other static members are the same components.
 *
 * @example
 * ```ts
 * h(AlertDialog, null, () => [
 *   h(AlertDialogTrigger, null, () => "Delete account"),
 *   h(AlertDialogContent, null, () => [
 *     h(AlertDialogHeader, null, () => [
 *       h(AlertDialogTitle, null, () => "Are you sure?"),
 *       h(AlertDialogDescription, null, () => "This cannot be undone."),
 *     ]),
 *     h(AlertDialogFooter, null, () => [
 *       h(AlertDialogCancel, null, () => "Cancel"),
 *       h(AlertDialogAction, { variant: "destructive", onClick: remove }, () => "Delete"),
 *     ]),
 *   ]),
 * ]);
 * ```
 */
export const AlertDialog = Object.assign(
  { ...AlertDialogRoot, name: "KimakAlertDialog" } as typeof AlertDialogRoot,
  {
    Root: AlertDialogRoot,
    Trigger: AlertDialogTrigger,
    Content: AlertDialogContent,
    Header: AlertDialogHeader,
    Footer: AlertDialogFooter,
    Title: AlertDialogTitle,
    Description: AlertDialogDescription,
    Action: AlertDialogAction,
    Cancel: AlertDialogCancel,
  },
);

export {
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
};
