import { omitNativeButtonAttrs } from "@kimak/core";
import { defineComponent, h, watchPostEffect, type VNode } from "vue";
import { mergeProps } from "../merge-props.js";
import { partProps, type PartProps } from "../part.js";
import { usePresence } from "../use-presence.js";
import { useToastPart } from "./use-toast.js";

/** Props of {@link ToastRoot}: the host tag. Its default tag is `div`. */
export interface ToastRootProps extends PartProps {}

/** Props of {@link ToastTitle}: the host tag. Its default tag is `div`. */
export interface ToastTitleProps extends PartProps {}

/** Props of {@link ToastDescription}: the host tag. Its default tag is `div`. */
export interface ToastDescriptionProps extends PartProps {}

/** Props of {@link ToastAction}: the host tag. Its default tag is `button`. */
export interface ToastActionProps extends PartProps {}

/** Props of {@link ToastClose}: the host tag. Its default tag is `button`. */
export interface ToastCloseProps extends PartProps {}

/**
 * Renders one toast: a live region (`role="status"`, or `role="alert"` for an error). It stays in
 * the DOM with `data-state="closed"` after the toast is dismissed, until its exit animation
 * finishes, and then asks the toaster to remove the toast.
 *
 * Exactly one `ToastRoot` belongs in the scoped slot of a `Toaster`, around everything else:
 * without it the toast is never removed from the store.
 */
export const ToastRoot = defineComponent({
  name: "KimakToastRoot",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { toaster, id, toast, getApi } = useToastPart("ToastRoot");
    const presence = usePresence({ present: () => toast.value?.state === "open" });

    // Once, when the exit is over, in the post-flush of the render that unmounted the element.
    // It also runs for a toast that was already closed when the region mounted. The flag keeps a
    // later run of the effect from asking again: a second `remove` would be a no-op, but the call
    // is part of the contract.
    let removed = false;
    watchPostEffect(() => {
      if (presence.mounted.value || removed) return;
      removed = true;
      toaster.remove(id);
    });

    return (): VNode | null => {
      // Read here, so the root follows its toast: `getRootProps` takes it from the store.
      void toast.value;
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getRootProps(id), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the `<div>` with the main text of the toast. Without slot content it shows the title of
 * the toast, and it follows `update()`.
 */
export const ToastTitle = defineComponent({
  name: "KimakToastTitle",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { id, toast, getApi } = useToastPart("ToastTitle");
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(getApi().getTitleProps(id), attrs),
        slots.default ? slots.default() : toast.value?.title,
      );
  },
});

/**
 * Renders the `<div>` with the secondary text of the toast. Without slot content it shows the
 * description of the toast, and it follows `update()`.
 */
export const ToastDescription = defineComponent({
  name: "KimakToastDescription",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { id, toast, getApi } = useToastPart("ToastDescription");
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(getApi().getDescriptionProps(id), attrs),
        slots.default ? slots.default() : toast.value?.description,
      );
  },
});

/**
 * Renders the `<button>` of the toast's `action`: pressing it runs the callback and dismisses the
 * toast. Without slot content it shows the label of the action. It renders nothing while the
 * toast has no action. With `as` it composes onto another element and drops the native button
 * attributes (`type`) when that element is not a button.
 */
export const ToastAction = defineComponent({
  name: "KimakToastAction",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { id, toast, getApi } = useToastPart("ToastAction");
    return (): VNode | null => {
      const action = toast.value?.action;
      if (!action) return null;
      const tag = props.as ?? "button";
      const actionProps = mergeProps(getApi().getActionProps(id), attrs);
      return h(
        tag,
        tag === "button" ? actionProps : omitNativeButtonAttrs(actionProps),
        slots.default ? slots.default() : action.label,
      );
    };
  },
});

/**
 * Renders the `<button>` that dismisses the toast. Its `aria-label` is the `closeLabel` of the toaster (`Close` by default); pass your own
 * `aria-label` for another language. Leave it empty for the Tailwind recipe to draw a cross, or
 * put your own icon inside. It renders nothing while the toast is not `dismissible`. With `as`
 * it composes onto another element and drops the native button attributes (`type`) when that
 * element is not a button.
 */
export const ToastClose = defineComponent({
  name: "KimakToastClose",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { id, toast, getApi } = useToastPart("ToastClose");
    return (): VNode | null => {
      if (!toast.value?.dismissible) return null;
      const tag = props.as ?? "button";
      const closeProps = mergeProps(getApi().getCloseProps(id), attrs);
      return h(
        tag,
        tag === "button" ? closeProps : omitNativeButtonAttrs(closeProps),
        slots.default?.(),
      );
    };
  },
});
