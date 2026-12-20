import { identityPropTypes } from "../../normalize.js";
import {
  mountDropdownMenu,
  type DropdownMenuHarness,
  type HarnessOptions,
} from "../../dropdown-menu/__fixtures__/dropdown-menu.harness.js";
import { connectContextMenu } from "../context-menu.connect.js";
import { trackContextMenu } from "../context-menu.effects.js";
import type { ContextMenuProps } from "../context-menu.types.js";
import { contextMenuVariant } from "../context-menu.variant.js";

/** What a test describes: the dropdown menu harness's options, with the props of a context menu. */
export interface ContextMenuHarnessOptions extends Omit<
  HarnessOptions,
  "props" | "variant" | "connect" | "track" | "trigger" | "noTrigger"
> {
  /** Props of the root menu. */
  props?: Partial<ContextMenuProps>;
}

/**
 * Mounts a context menu the way an adapter does: the area is a `div` that is always there, the
 * positioner and the content are rendered while the menu is open, the part props are written
 * onto the elements on every change, the handlers are called with the DOM events, and
 * `trackContextMenu` runs while a menu is open. See `mountDropdownMenu`.
 */
export function mountContextMenu(options: ContextMenuHarnessOptions = {}): DropdownMenuHarness {
  const { triggerDisabled, ...rest } = options;
  return mountDropdownMenu({
    ...rest,
    variant: contextMenuVariant,
    connect: (service) => connectContextMenu(service, identityPropTypes),
    track: (service) => trackContextMenu(service),
    trigger: {
      tag: "div",
      getProps: (service) =>
        connectContextMenu(service, identityPropTypes).getTriggerProps({
          disabled: triggerDisabled,
        }),
    },
  });
}

/** The slice of a pointer event the tests set. */
export interface PressInit {
  pointerType?: string;
  pointerId?: number;
  x?: number;
  y?: number;
  button?: number;
  buttons?: number;
  ctrlKey?: boolean;
}

/** Dispatches a pointer event as a `MouseEvent` that carries a `pointerType` and a `pointerId`. */
export function press(
  type: "pointerdown" | "pointermove" | "pointerup" | "pointercancel",
  target: EventTarget,
  init: PressInit = {},
): Event {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    clientX: init.x ?? 0,
    clientY: init.y ?? 0,
    button: init.button ?? 0,
    buttons: init.buttons ?? 0,
    ctrlKey: init.ctrlKey ?? false,
  });
  Object.defineProperty(event, "pointerType", { value: init.pointerType ?? "mouse" });
  Object.defineProperty(event, "pointerId", { value: init.pointerId ?? 1 });
  target.dispatchEvent(event);
  return event;
}

/** The slice of a `contextmenu` event the tests set. */
export interface ContextMenuInit {
  x?: number;
  y?: number;
  /** `2` for the secondary button. @default 0, like the keyboard's event */
  button?: number;
  ctrlKey?: boolean;
}

/** Dispatches a `contextmenu` event on `target` and returns it, so a test can read `defaultPrevented`. */
export function contextMenu(target: EventTarget, init: ContextMenuInit = {}): MouseEvent {
  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    cancelable: true,
    composed: true,
    clientX: init.x ?? 0,
    clientY: init.y ?? 0,
    button: init.button ?? 0,
    ctrlKey: init.ctrlKey ?? false,
  });
  target.dispatchEvent(event);
  return event;
}

/** A right click: the secondary button goes down, and the browser follows with `contextmenu`. */
export function rightClick(target: EventTarget, init: { x?: number; y?: number } = {}): MouseEvent {
  press("pointerdown", target, { ...init, button: 2, buttons: 2 });
  const event = contextMenu(target, { ...init, button: 2 });
  press("pointerup", target, { ...init, button: 2 });
  return event;
}
