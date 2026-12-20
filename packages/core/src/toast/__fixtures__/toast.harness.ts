import { identityPropTypes } from "../../normalize.js";
import { onAnimationsFinished } from "../../platform/presence.js";
import type { Dict } from "../../types.js";
import { connectToaster, type ToasterApi } from "../toast.connect.js";
import { trackToaster } from "../toast.effects.js";
import { createToaster, type Toaster } from "../toast.toaster.js";
import type { ToasterOptions } from "../toast.types.js";

/** What a test describes. */
export interface ToastHarnessOptions {
  /** Options of the toaster. */
  options?: ToasterOptions;
  /** Run `trackToaster()` right after mounting. @default true */
  track?: boolean;
  /** Put the viewport in the DOM before `trackToaster()` runs. @default true */
  mountViewport?: boolean;
  /**
   * What the adapter does when a toast closes. `immediate` removes it at once, as `usePresence`
   * does in an environment without CSS animations (jsdom). `manual` leaves the closed toast in
   * the DOM until the test calls `finishExit(id)`, like an exit animation that is still running.
   * @default "manual"
   */
  exit?: "immediate" | "manual";
}

/** A rendered toast: its element and the elements of its parts. */
export interface RenderedToast {
  root: HTMLElement;
  title: HTMLElement;
  description: HTMLElement;
  action: HTMLButtonElement | null;
  close: HTMLButtonElement | null;
}

/** The handlers the harness last saw for an element, so one listener per element calls the latest. */
const handlers = new WeakMap<HTMLElement, Record<string, ((event: Event) => void) | undefined>>();

/** Writes the props `connect()` returned onto an element, the way an adapter's normalizer does. */
function applyProps(element: HTMLElement, props: Dict): void {
  const seen = handlers.get(element) ?? {};
  handlers.set(element, seen);
  for (const [key, value] of Object.entries(props)) {
    if (key === "ref") {
      (value as (node: HTMLElement | null) => void)(element);
    } else if (key === "onClick") {
      if (!("click" in seen)) {
        element.addEventListener("click", (event) => seen.click?.(event));
      }
      seen.click = value as (event: Event) => void;
    } else if (key === "tabIndex") {
      element.tabIndex = value as number;
    } else if (value === undefined || value === false) {
      element.removeAttribute(key);
    } else {
      element.setAttribute(key, value === true ? "true" : String(value));
    }
  }
}

/** The harness: a mounted region, the toaster behind it, and what a test needs to poke at it. */
export interface ToastHarness {
  toaster: Toaster;
  /** The viewport element. */
  viewport: HTMLElement;
  /** A button outside the region that tests focus first. */
  outside: HTMLButtonElement;
  /** How many times the harness rendered. */
  renders: () => number;
  /** The rendered toasts by id, in DOM order. */
  rendered: () => string[];
  /** The elements of one rendered toast. Throws when it is not rendered. */
  get: (id: string) => RenderedToast;
  /** Whether a toast is in the DOM. */
  has: (id: string) => boolean;
  /** What an adapter does when the exit animation of a closed toast has finished. */
  finishExit: (id: string) => void;
  /** Puts the viewport in the DOM, as a portal does after the first render. */
  mountViewport: () => void;
  /** Starts `trackToaster()`; returns its cleanup. */
  track: () => () => void;
  /** Runs the cleanup of everything the harness started and removes its elements. */
  dispose: () => void;
}

/**
 * Mounts a toaster the way an adapter does: the viewport is a direct child of `body` (a portal),
 * each toast is rendered from `connectToaster()` in its own element and re-rendered when the
 * toaster changes, a closed toast stays in the DOM for its exit, and the adapter removes it
 * when that ends. `trackToaster()` runs while the region is mounted.
 */
export function mountToaster(harnessOptions: ToastHarnessOptions = {}): ToastHarness {
  const { track = true, mountViewport = true, exit = "manual" } = harnessOptions;
  const toaster = createToaster(harnessOptions.options);
  const outside = document.createElement("button");
  outside.type = "button";
  outside.textContent = "Outside";
  document.body.append(outside);

  const viewport = document.createElement("div");
  const toasts = new Map<string, RenderedToast>();
  let renderCount = 0;
  const stops: Array<() => void> = [];

  const api = (): ToasterApi => connectToaster(toaster, identityPropTypes);

  const unmount = (id: string): void => {
    const toast = toasts.get(id);
    if (!toast) return;
    toasts.delete(id);
    (toaster.service.ref(`toast:${id}`) as (node: HTMLElement | null) => void)(null);
    toast.root.remove();
  };

  const render = (): void => {
    renderCount += 1;
    const current = api();
    const visible = current.toasts;
    const visibleIds = new Set(visible.map((toast) => toast.id));
    for (const id of [...toasts.keys()]) if (!visibleIds.has(id)) unmount(id);

    applyProps(viewport, current.getViewportProps());
    visible.forEach((data, index) => {
      let toast = toasts.get(data.id);
      if (!toast) {
        const root = document.createElement("div");
        const title = document.createElement("div");
        const description = document.createElement("div");
        root.append(title, description);
        toast = { root, title, description, action: null, close: null };
        toasts.set(data.id, toast);
      }
      applyProps(toast.root, current.getRootProps(data.id));
      applyProps(toast.title, current.getTitleProps(data.id));
      applyProps(toast.description, current.getDescriptionProps(data.id));
      toast.title.textContent = data.title ?? "";
      toast.description.textContent = data.description ?? "";

      if (data.action && !toast.action) {
        toast.action = document.createElement("button");
        toast.root.append(toast.action);
      } else if (!data.action && toast.action) {
        toast.action.remove();
        toast.action = null;
      }
      if (toast.action && data.action) {
        applyProps(toast.action, current.getActionProps(data.id));
        toast.action.textContent = data.action.label;
      }

      if (data.dismissible && !toast.close) {
        toast.close = document.createElement("button");
        toast.root.append(toast.close);
      } else if (!data.dismissible && toast.close) {
        toast.close.remove();
        toast.close = null;
      }
      if (toast.close) applyProps(toast.close, current.getCloseProps(data.id));

      // Keep the DOM in render order without moving a node that is already in place.
      if (viewport.children[index] !== toast.root) {
        viewport.insertBefore(toast.root, viewport.children[index] ?? null);
      }
    });
  };

  const finishExit = (id: string): void => {
    toaster.remove(id);
  };

  const startExits = (): void => {
    for (const data of toaster.getSnapshot().context.toasts) {
      if (data.state !== "closed") continue;
      const element = toasts.get(data.id)?.root;
      if (!element) {
        toaster.remove(data.id);
        continue;
      }
      if (exit === "immediate") onAnimationsFinished(element, () => finishExit(data.id));
    }
  };

  const mountRegion = (): void => {
    document.body.append(viewport);
    render();
  };
  if (mountViewport) mountRegion();
  stops.push(
    toaster.subscribe(() => {
      if (!viewport.isConnected) return;
      render();
      startExits();
    }),
  );

  const startTracking = (): (() => void) => {
    if (mountViewport && !viewport.isConnected) mountRegion();
    const stop = trackToaster(toaster);
    stops.push(stop);
    return stop;
  };
  if (track) startTracking();

  return {
    toaster,
    viewport,
    outside,
    renders: () => renderCount,
    rendered: () =>
      [...viewport.children].flatMap((child) => {
        const entry = [...toasts].find(([, toast]) => toast.root === child);
        return entry ? [entry[0]] : [];
      }),
    get: (id) => {
      const toast = toasts.get(id);
      if (!toast) throw new Error(`toast "${id}" is not rendered`);
      return toast;
    },
    has: (id) => toasts.has(id),
    finishExit,
    mountViewport: () => {
      if (!viewport.isConnected) mountRegion();
    },
    track: startTracking,
    dispose: () => {
      for (const stop of stops.reverse()) stop();
      for (const id of [...toasts.keys()]) unmount(id);
      viewport.remove();
      outside.remove();
    },
  };
}
