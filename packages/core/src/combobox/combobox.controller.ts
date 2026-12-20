import { createItemHandlers, type ComboboxItemHandlers } from "./combobox.items.js";
import { createInputHandlers, type ComboboxInputHandlers } from "./combobox.keyboard.js";
import { isComboboxOpen, type ComboboxService } from "./combobox.machine.js";
import { createPressHandlers, type ComboboxPressHandlers } from "./combobox.pointer.js";

/**
 * What `connect()` last learned about one item, keyed by its value. The handlers are shared by
 * every item, so they read the item's own props here instead of closing over them.
 */
export interface ComboboxItemEntry {
  /** The item cannot be highlighted or chosen. */
  disabled: boolean;
  /** The text the input shows once the item is chosen. `undefined`: the item's text. */
  textValue: string | undefined;
}

/**
 * What the handlers of one combobox share: the registry of its items. It belongs to one service
 * and lives as long as the service does (see {@link getComboboxController}), because
 * `connect()` runs on every render while the handlers must keep their identity.
 */
export interface ComboboxController {
  /** The service this controller belongs to. */
  readonly service: ComboboxService;
  /** The items by value, as the last `connect()` call described them. */
  readonly items: Map<string, ComboboxItemEntry>;
  /** The handlers of the input. */
  readonly inputHandlers: ComboboxInputHandlers;
  /** The handlers of the control, the buttons, and the popup. */
  readonly pressHandlers: ComboboxPressHandlers;
  /** The handlers shared by the items. */
  readonly itemHandlers: ComboboxItemHandlers;
}

const controllers = new WeakMap<ComboboxService, ComboboxController>();

/**
 * Returns `handlers` with the handlers named by `keys` ignoring their event while `isActive` is
 * false. This is the one place that keeps a list that is closing (still mounted for its exit
 * animation, so its items still receive pointer events) from changing the highlight: those
 * handlers are exactly the ones named here.
 */
function whenActive<H extends object, K extends keyof H>(
  handlers: H,
  keys: readonly K[],
  isActive: () => boolean,
): H {
  const guarded = { ...handlers };
  for (const key of keys) {
    const handler = handlers[key] as unknown as (event: unknown) => void;
    guarded[key] = ((event: unknown) => {
      if (isActive()) handler(event);
    }) as unknown as H[K];
  }
  return guarded;
}

function createController(service: ComboboxService): ComboboxController {
  const isOpen = () => {
    const { context, props } = service.getSnapshot();
    return isComboboxOpen(context, props);
  };
  let inputHandlers: ComboboxInputHandlers | undefined;
  let pressHandlers: ComboboxPressHandlers | undefined;
  let itemHandlers: ComboboxItemHandlers | undefined;

  const controller: ComboboxController = {
    service,
    items: new Map(),
    get inputHandlers() {
      return (inputHandlers ??= createInputHandlers(controller));
    },
    get pressHandlers() {
      return (pressHandlers ??= createPressHandlers(service));
    },
    get itemHandlers() {
      // A click stays live: it is how the item that closes the list is chosen.
      return (itemHandlers ??= whenActive(
        createItemHandlers(controller),
        ["onPointerMove", "onPointerLeave"],
        isOpen,
      ));
    },
  };
  return controller;
}

/**
 * Returns the controller of a combobox service, creating it on first use.
 *
 * It lives in a `WeakMap` keyed by the service, not in the adapter and not in `connect()`'s
 * closure: `connect()` runs on every render, while the handlers must keep their identity. The
 * service is the one object that exists exactly as long as the combobox, in every adapter, so
 * the same lookup works in React, Vue, and Svelte and the entry is collected with the service.
 *
 * @example
 * ```ts
 * const controller = getComboboxController(service);
 * controller.items.get("apple")?.disabled;
 * ```
 */
export function getComboboxController(service: ComboboxService): ComboboxController {
  let controller = controllers.get(service);
  if (!controller) {
    controller = createController(service);
    controllers.set(service, controller);
  }
  return controller;
}
