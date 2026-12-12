import { createService, type Service, type Snapshot } from "../machine.js";
import { requestControllable, resolveControllable } from "../platform/controllable.js";
import {
  tabsDefaults,
  type TabsContentState,
  type TabsContext,
  type TabsEvent,
  type TabsProps,
  type TabsTriggerState,
} from "./tabs.types.js";

/** A running tabs machine. */
export type TabsService = Service<TabsContext, TabsProps, TabsEvent>;

const EMPTY_SET: ReadonlySet<string> = new Set();

/**
 * The value of the selected tab: the controlled `value` prop, else the uncontrolled state.
 * `null` while none is selected; an empty string selects no tab either.
 */
export function getTabsValue(context: TabsContext, props: TabsProps): string | null {
  return resolveControllable<string | null>(props.value, context.value);
}

/**
 * Whether the tab `value` is the selected one. An empty value is never active, so an empty
 * string as the tabs' value selects no tab, even next to a tab whose own value is empty.
 */
function isActive(context: TabsContext, props: TabsProps, value: string): boolean {
  return value !== "" && getTabsValue(context, props) === value;
}

/**
 * The slice of a snapshot the trigger `value` renders from. Pure, and cheap enough to run for
 * every trigger on every change: adapters subscribe each trigger to it (React `useSelector`) and
 * compare slices shallowly, so selecting a tab or moving focus re-renders only the triggers
 * involved.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectTabsTriggerState(snapshot, value));
 * ```
 */
export function selectTabsTriggerState(
  snapshot: Snapshot<TabsContext, TabsProps>,
  value: string,
): TabsTriggerState {
  const { context, props } = snapshot;
  return {
    active: isActive(context, props, value),
    focused: context.focusedValue === value,
    contentRendered: context.contents.has(value),
    orientation: props.orientation ?? tabsDefaults.orientation,
  };
}

/**
 * The slice of a snapshot the panel `value` renders from. Pure: adapters subscribe each panel to
 * it, so selecting a tab re-renders the two panels involved, not the others.
 *
 * @example
 * ```ts
 * const state = useSelector(service, (snapshot) => selectTabsContentState(snapshot, value));
 * ```
 */
export function selectTabsContentState(
  snapshot: Snapshot<TabsContext, TabsProps>,
  value: string,
): TabsContentState {
  const { context, props } = snapshot;
  return {
    active: isActive(context, props, value),
    triggerRendered: context.triggers.has(value),
    orientation: props.orientation ?? tabsDefaults.orientation,
  };
}

function requestValue(context: TabsContext, props: TabsProps, next: string): TabsContext {
  const value = requestControllable<string | null>({
    controlled: props.value,
    uncontrolled: context.value,
    next,
    // `next` is always a string: the callback type has no `null`.
    onChange: (requested) => {
      if (requested !== null) props.onValueChange?.(requested);
    },
  });
  return value === context.value ? context : { ...context, value };
}

function setFocusedValue(context: TabsContext, focusedValue: string | null): TabsContext {
  return context.focusedValue === focusedValue ? context : { ...context, focusedValue };
}

/** The set with `value` added or removed, or the same set when nothing changes. */
function withMember(
  set: ReadonlySet<string>,
  value: string,
  present: boolean,
): ReadonlySet<string> {
  if (set.has(value) === present) return set;
  const next = new Set(set);
  if (present) next.add(value);
  else next.delete(value);
  return next;
}

/**
 * Creates the tabs machine. It holds the uncontrolled value, the trigger that has focus (the
 * roving tab stop), and which triggers and panels are in the DOM, so each can reference the
 * other only while it exists. Tab order is not state: it is read from the DOM when a key moves
 * focus.
 *
 * @example
 * ```ts
 * const service = createTabsMachine({ id: "settings", defaultValue: "account" });
 * service.send({ type: "SELECT", value: "password" });
 * ```
 */
export function createTabsMachine(props: TabsProps): TabsService {
  return createService<TabsContext, TabsProps, TabsEvent>({
    props,
    context: (initial) => ({
      value: initial.defaultValue ?? null,
      focusedValue: null,
      triggers: EMPTY_SET,
      contents: EMPTY_SET,
    }),
    on: (context, event, { props: currentProps }) => {
      switch (event.type) {
        case "SELECT":
        case "SET_VALUE":
          return requestValue(context, currentProps, event.value);
        case "FOCUS":
          return setFocusedValue(context, event.value);
        case "BLUR":
          return setFocusedValue(context, null);
        case "TRIGGER_RENDERED": {
          const triggers = withMember(context.triggers, event.value, event.rendered);
          const next = triggers === context.triggers ? context : { ...context, triggers };
          // A focused trigger that is removed fires no blur: give the tab stop back to the list.
          if (!event.rendered && next.focusedValue === event.value) {
            return setFocusedValue(next, null);
          }
          return next;
        }
        case "CONTENT_RENDERED": {
          const contents = withMember(context.contents, event.value, event.rendered);
          return contents === context.contents ? context : { ...context, contents };
        }
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}
