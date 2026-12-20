"use client";

import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { connectToaster, type Toaster, type ToasterApi } from "@kimak/core";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useToaster, useToastId } from "./context.js";
import { useToastById } from "./use-toast.js";

/**
 * Connects a toaster for one part. The parts do not subscribe to the whole store: the props of a
 * toast's parts depend on the toast, which each part reads on its own where it needs it.
 */
function useToastApi(toaster: Toaster): ToasterApi<ReactPropTypes> {
  return connectToaster(toaster, normalizeProps);
}

/** Props of {@link ToastRoot}: the native `<div>` attributes and `render`. */
export type ToastRootProps = WithRender<ComponentProps<"div">>;

/**
 * Renders one toast: a live region (`role="status"`, or `role="alert"` for an error). It stays in
 * the DOM with `data-state="closed"` after the toast is dismissed, until its exit animation
 * finishes, and then asks the toaster to remove the toast.
 *
 * Exactly one `ToastRoot` belongs in the render function of a `Toaster`, around everything else:
 * without it the toast is never removed from the store.
 */
export function ToastRoot({ render, ...props }: ToastRootProps) {
  const toaster = useToaster();
  const id = useToastId("ToastRoot");
  const api = useToastApi(toaster);
  const toast = useToastById(toaster, id);
  const presence = usePresence(toast?.state === "open");
  const rootProps = useMergedProps(api.getRootProps(id), props, { ref: presence.ref });

  // Once, when the exit is over. A layout effect, so the store drops the toast in the same
  // commit and no frame shows a rendered toast the store has already forgotten. The ref keeps
  // StrictMode's second effect run from asking again (a second `remove` would be a no-op, but
  // the call is part of the contract).
  const mounted = presence.mounted;
  const removed = useRef(false);
  useLayoutEffect(() => {
    if (mounted || removed.current) return;
    removed.current = true;
    toaster.remove(id);
  }, [mounted, toaster, id]);

  if (!mounted) return null;
  return <Primitive.div render={render} {...rootProps} />;
}

/** Props of {@link ToastTitle}: the native `<div>` attributes and `render`. */
export type ToastTitleProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `<div>` with the main text of the toast. Without children it shows the title of
 * the toast, and it follows `update()`.
 */
export function ToastTitle({ render, children, ...props }: ToastTitleProps) {
  const toaster = useToaster();
  const id = useToastId("ToastTitle");
  const toast = useToastById(toaster, id);
  const titleProps = useMergedProps(useToastApi(toaster).getTitleProps(id), props);
  return (
    <Primitive.div render={render} {...titleProps}>
      {children ?? toast?.title}
    </Primitive.div>
  );
}

/** Props of {@link ToastDescription}: the native `<div>` attributes and `render`. */
export type ToastDescriptionProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `<div>` with the secondary text of the toast. Without children it shows the
 * description of the toast, and it follows `update()`.
 */
export function ToastDescription({ render, children, ...props }: ToastDescriptionProps) {
  const toaster = useToaster();
  const id = useToastId("ToastDescription");
  const toast = useToastById(toaster, id);
  const descriptionProps = useMergedProps(useToastApi(toaster).getDescriptionProps(id), props);
  return (
    <Primitive.div render={render} {...descriptionProps}>
      {children ?? toast?.description}
    </Primitive.div>
  );
}

/** Props of {@link ToastAction}: the native `<button>` attributes and `render`. */
export type ToastActionProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` of the toast's `action`: pressing it runs the callback and dismisses the
 * toast. Without children it shows the label of the action. It renders nothing while the toast
 * has no action.
 */
export function ToastAction({ render, children, ...props }: ToastActionProps) {
  const toaster = useToaster();
  const id = useToastId("ToastAction");
  const toast = useToastById(toaster, id);
  const actionProps = useMergedProps(useToastApi(toaster).getActionProps(id), props);
  if (!toast?.action) return null;
  return (
    <Primitive.button render={render} {...actionProps}>
      {children ?? toast.action.label}
    </Primitive.button>
  );
}

/** Props of {@link ToastClose}: the native `<button>` attributes and `render`. */
export type ToastCloseProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` that dismisses the toast. Its `aria-label` is the `closeLabel` of the toaster (`Close` by default); pass your own
 * `aria-label` for another language. Leave it empty for the Tailwind recipe to draw a cross, or
 * put your own icon inside. It renders nothing while the toast is not `dismissible`.
 */
export function ToastClose({ render, ...props }: ToastCloseProps) {
  const toaster = useToaster();
  const id = useToastId("ToastClose");
  const toast = useToastById(toaster, id);
  const closeProps = useMergedProps(useToastApi(toaster).getCloseProps(id), props);
  if (!toast?.dismissible) return null;
  return <Primitive.button render={render} {...closeProps} />;
}
