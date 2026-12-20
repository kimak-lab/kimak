"use client";

import { memo, useLayoutEffect, type ComponentProps, type ReactNode } from "react";
import {
  connectToaster,
  selectToastIds,
  trackToaster,
  type Toaster as ToasterStore,
  type ToastData,
} from "@kimak/core";
import { normalizeProps } from "../normalize-props.js";
import { Portal } from "../portal.js";
import { Primitive } from "../primitive.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { ToastItemContext, ToastRegionContext, useToaster } from "./context.js";
import { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle } from "./toast.js";
import { useToastById } from "./use-toast.js";

/**
 * The render function of a {@link Toaster}: it receives one toast and returns its content, which
 * must contain exactly one {@link ToastRoot}. It runs again when that toast changes.
 */
export type ToastRenderer = (toast: ToastData) => ReactNode;

/** Props of {@link Toaster}: the toaster, where to render, host attributes, and the renderer. */
export type ToasterProps = WithRender<Omit<ComponentProps<"div">, "children">> & {
  /** The toaster whose toasts this region shows. Create it once, outside any component. */
  toaster: ToasterStore;
  /**
   * The element the region is rendered into.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders the content of one toast. It returns exactly one `ToastRoot` with the parts inside.
   * Without it each toast renders its title, description, action, and close button, as it has
   * them.
   */
  children?: ToastRenderer;
};

/**
 * The structure of a toast that has no renderer: the title, the description, the action, and the
 * close button, each only when the toast has it.
 */
function renderDefaultToast(toast: ToastData): ReactNode {
  return (
    <ToastRoot>
      {toast.title ? <ToastTitle /> : null}
      {toast.description ? <ToastDescription /> : null}
      <ToastAction />
      <ToastClose />
    </ToastRoot>
  );
}

interface ToastItemProps {
  id: string;
  children?: ToastRenderer;
}

/**
 * One toast of the region. It follows its own toast only, and it is memoized on its id and its
 * renderer, so a toast that arrives or leaves does not render the ones that stay.
 */
const ToastItem = memo(function ToastItem({ id, children }: ToastItemProps) {
  const toaster = useToaster();
  const toast = useToastById(toaster, id);
  if (!toast) return null;
  return (
    <ToastItemContext value={id}>
      {children ? children(toast) : renderDefaultToast(toast)}
    </ToastItemContext>
  );
});

/**
 * Renders the region that shows the toasts of a toaster: a labelled `<div role="region">` in a
 * portal (a direct child of `body` by default), with one toast per toast the toaster shows.
 *
 * While it is mounted it runs the toaster's effects: the lifetimes, pausing, the shortcut,
 * Escape, and focus hand-off. Render it once per toaster, anywhere in the tree. Toasts created
 * before it mounted appear when it does. It renders nothing on the server.
 *
 * It re-renders when a toast arrives or leaves, not when a toast changes.
 */
export function Toaster({ toaster, container, render, children, ...props }: ToasterProps) {
  const ids = useSelector(toaster, selectToastIds);
  const viewportProps = useMergedProps(
    connectToaster(toaster, normalizeProps).getViewportProps(),
    props,
  );

  // Timers and listeners belong to the mounted region. The portal renders one commit later, so
  // the effect looks the elements up when an event arrives, not when it starts.
  useLayoutEffect(() => trackToaster(toaster), [toaster]);

  return (
    <Portal container={container}>
      <ToastRegionContext value={toaster}>
        <Primitive.div render={render} {...viewportProps}>
          {ids.map((id) => (
            <ToastItem key={id} id={id}>
              {children}
            </ToastItem>
          ))}
        </Primitive.div>
      </ToastRegionContext>
    </Portal>
  );
}
