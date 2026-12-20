import { createTypeahead, type Typeahead } from "../platform/typeahead.js";
import { createItemHandlers, type SelectItemHandlers } from "./select.items.js";
import {
  createContentHandlers,
  createTriggerHandlers,
  type SelectContentHandlers,
  type SelectTriggerHandlers,
} from "./select.keyboard.js";
import { isSelectOpen, type SelectService } from "./select.machine.js";

/**
 * What `connect()` last learned about one item, keyed by its value. The handlers are shared by
 * every item, so they read the item's own props here instead of closing over them.
 */
export interface SelectItemEntry {
  /** The item cannot be highlighted or chosen. */
  disabled: boolean;
  /** The text typeahead matches. `undefined`: the item's text. */
  textValue: string | undefined;
}

/**
 * What the handlers of one select share: the registry of its items and its typeahead session.
 * It belongs to one service and lives as long as the service does (see
 * {@link getSelectController}), because `connect()` runs on every render while the typeahead
 * session holds a timer that must survive it.
 */
export interface SelectController {
  /** The service this controller belongs to. */
  readonly service: SelectService;
  /** The items by value, as the last `connect()` call described them. */
  readonly items: Map<string, SelectItemEntry>;
  /** The typeahead session, shared by the open list and the closed trigger. */
  readonly typeahead: Typeahead;
  /** Drops the typeahead query and its timer. */
  dispose: () => void;
  /** The handlers of the trigger. */
  readonly triggerHandlers: SelectTriggerHandlers;
  /** The handlers of the content. */
  readonly contentHandlers: SelectContentHandlers;
  /** The handlers shared by the items. */
  readonly itemHandlers: SelectItemHandlers;
}

const controllers = new WeakMap<SelectService, SelectController>();

/**
 * Returns `handlers` with the handlers named by `keys` ignoring their event while `isActive` is
 * false. This is the one place that keeps a list that is closing (still mounted for its exit
 * animation, so its items still receive pointer and focus events) from moving focus or changing
 * the highlight: those handlers are exactly the ones named here.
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

function createController(service: SelectService): SelectController {
  const typeahead = createTypeahead();
  const isOpen = () => {
    const { context, props } = service.getSnapshot();
    return isSelectOpen(context, props);
  };
  let triggerHandlers: SelectTriggerHandlers | undefined;
  let contentHandlers: SelectContentHandlers | undefined;
  let itemHandlers: SelectItemHandlers | undefined;

  const controller: SelectController = {
    service,
    items: new Map(),
    typeahead,
    dispose() {
      typeahead.reset();
    },
    get triggerHandlers() {
      return (triggerHandlers ??= createTriggerHandlers(controller));
    },
    get contentHandlers() {
      // Only focus is guarded: Escape and Tab on a list that is still closing stay harmless.
      return (contentHandlers ??= whenActive(
        createContentHandlers(controller),
        ["onFocus"],
        isOpen,
      ));
    },
    get itemHandlers() {
      // A click stays live: it is how the item that closes the list is chosen.
      return (itemHandlers ??= whenActive(
        createItemHandlers(controller),
        ["onPointerMove", "onPointerLeave", "onFocus"],
        isOpen,
      ));
    },
  };
  return controller;
}

/**
 * Returns the controller of a select service, creating it on first use.
 *
 * It lives in a `WeakMap` keyed by the service, not in the adapter and not in `connect()`'s
 * closure: `connect()` runs on every render, while the typeahead session must survive
 * re-renders and the handlers must keep their identity. The service is the one object that
 * exists exactly as long as the select, in every adapter, so the same lookup works in React,
 * Vue, and Svelte and the entry is collected with the service.
 *
 * @example
 * ```ts
 * const controller = getSelectController(service);
 * controller.items.get("apple")?.disabled;
 * ```
 */
export function getSelectController(service: SelectService): SelectController {
  let controller = controllers.get(service);
  if (!controller) {
    controller = createController(service);
    controllers.set(service, controller);
  }
  return controller;
}
