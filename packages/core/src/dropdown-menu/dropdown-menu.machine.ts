import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import type { Point } from "../platform/pointer-drag.js";
import { samePosition } from "../platform/position.js";
import type {
  DropdownMenuContext,
  DropdownMenuEvent,
  DropdownMenuItemState,
  DropdownMenuProps,
} from "./dropdown-menu.types.js";

/** A running dropdown menu machine: the root menu, or a submenu linked to it through `parent`. */
export type DropdownMenuService = Service<
  DropdownMenuContext,
  DropdownMenuProps,
  DropdownMenuEvent
>;

const EMPTY_LABELS: ReadonlySet<string> = new Set();

/** Whether the menu is open: the controlled `open` prop when set, else the machine state. */
export function isDropdownMenuOpen(
  context: DropdownMenuContext,
  props: DropdownMenuProps,
): boolean {
  return resolveControllable(props.open, context.open);
}

/**
 * The slice of a snapshot the item with this element id renders from. Pure, and cheap enough to
 * run for every item on every change: adapters subscribe each item to it (React `useSelector`)
 * and compare slices shallowly, so moving the highlight re-renders only the two items involved.
 *
 * A sub trigger is an item of the menu around it: pass it the snapshot of that menu (the
 * `parent` prop of the submenu's service).
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectDropdownMenuItemState(snapshot, id));
 * ```
 */
export function selectDropdownMenuItemState(
  snapshot: Snapshot<DropdownMenuContext, DropdownMenuProps>,
  itemId: string,
): DropdownMenuItemState {
  const { context, props } = snapshot;
  return {
    highlighted: context.highlightedId === itemId && isDropdownMenuOpen(context, props),
  };
}

function samePoint(left: Point | null, right: Point | null): boolean {
  if (left === right) return true;
  if (!left || !right) return false;
  return left.x === right.x && left.y === right.y;
}

function requestOpen(
  context: DropdownMenuContext,
  props: DropdownMenuProps,
  event: Extract<DropdownMenuEvent, { type: "OPEN" }>,
): DropdownMenuContext {
  if (isDropdownMenuOpen(context, props)) {
    // Opening an open menu at another point moves it; anywhere else it changes nothing.
    if (event.point && !samePoint(context.anchorPoint, event.point)) {
      return { ...context, anchorPoint: event.point };
    }
    return context;
  }
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next: true,
    onChange: props.onOpenChange,
  });
  // A fresh opening starts without a highlight, whatever the last one left behind.
  return {
    ...context,
    open,
    entry: event.entry ?? "content",
    anchorPoint: event.point ?? null,
    highlightedId: null,
  };
}

function requestClose(context: DropdownMenuContext, props: DropdownMenuProps): DropdownMenuContext {
  const open = requestControllable({
    controlled: props.open,
    uncontrolled: context.open,
    next: false,
    onChange: props.onOpenChange,
  });
  // A controlled parent that keeps the menu open keeps its highlight as well.
  if (resolveControllable(props.open, open)) {
    return open === context.open ? context : { ...context, open };
  }
  const settled =
    !context.open &&
    context.entry === "content" &&
    context.anchorPoint === null &&
    context.highlightedId === null;
  if (settled) return context;
  return { ...context, open, entry: "content", anchorPoint: null, highlightedId: null };
}

/**
 * Creates the dropdown menu machine. It holds the open state, the highlighted item (by element
 * id), the point the menu is anchored to when it has no trigger, the measured position, and
 * which optional parts are in the DOM. Item order is not state: handlers read it from the DOM.
 * Timers, typeahead, and the pointer tracking toward a submenu are not part of it: they belong
 * to the service's controller, which `connect()` creates on first use.
 *
 * A submenu is another service of this machine. Pass the service of the menu around it as
 * `parent`.
 *
 * @example
 * ```ts
 * const menu = createDropdownMenuMachine({ id: "file-menu" });
 * const more = createDropdownMenuMachine({ id: "file-more", parent: menu });
 * menu.send({ type: "OPEN", entry: "first" });
 * ```
 */
export function createDropdownMenuMachine(props: DropdownMenuProps): DropdownMenuService {
  return createService<DropdownMenuContext, DropdownMenuProps, DropdownMenuEvent>({
    props,
    context: (initial) => ({
      open: initial.defaultOpen ?? false,
      entry: "content",
      anchorPoint: null,
      highlightedId: null,
      position: null,
      rendered: { trigger: false, content: false },
      labels: EMPTY_LABELS,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "OPEN":
          return requestOpen(context, currentProps, event);
        case "CLOSE":
          return requestClose(context, currentProps);
        case "TOGGLE":
          return isDropdownMenuOpen(context, currentProps)
            ? requestClose(context, currentProps)
            : requestOpen(context, currentProps, { type: "OPEN", entry: event.entry });
        case "HIGHLIGHT":
          return context.highlightedId === event.id
            ? context
            : { ...context, highlightedId: event.id };
        case "POSITION": {
          if (samePosition(context.position, event.position)) return context;
          return { ...context, position: event.position };
        }
        case "PART_RENDERED": {
          if (context.rendered[event.part] === event.rendered) return context;
          return { ...context, rendered: { ...context.rendered, [event.part]: event.rendered } };
        }
        case "ITEM_RENDERED":
          if (event.rendered || context.highlightedId !== event.id) return context;
          return { ...context, highlightedId: null };
        case "LABEL_RENDERED": {
          if (context.labels.has(event.id) === event.rendered) return context;
          const labels = new Set(context.labels);
          if (event.rendered) labels.add(event.id);
          else labels.delete(event.id);
          return { ...context, labels };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
