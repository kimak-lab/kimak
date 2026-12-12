import { tabsAnatomy, type Orientation, type TabsPart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds, createItemId } from "../platform/ids.js";
import {
  getListEntryItem,
  getListItemValue,
  getListMove,
  getNextListItem,
  queryListItems,
  type ListKeyEvent,
} from "../platform/list-navigation.js";
import { dataIf } from "../types.js";
import {
  getTabsValue,
  selectTabsContentState,
  selectTabsTriggerState,
  type TabsService,
} from "./tabs.machine.js";
import { tabsDefaults, type TabsContentProps, type TabsTriggerProps } from "./tabs.types.js";

/** The api of tabs: the selected value, the setter, and the props of each part. */
export interface TabsApi<T extends PropTypes = DictPropTypes> {
  /** The value of the selected tab, or `null` while none is selected. */
  value: string | null;
  /** The axis the tabs are laid out along. */
  orientation: Orientation;
  /** Requests the tab `value` as a controlled parent would. Not checked against the triggers. */
  setValue: (value: string) => void;
  /** Props of the root `<div>`. */
  getRootProps: () => T["element"];
  /** Props of the `role="tablist"` list `<div>`. */
  getListProps: () => T["element"];
  /**
   * Props of one trigger `<button role="tab">`. They depend only on `selectTabsTriggerState(
   * snapshot, props.value)` and on `props`, so a trigger can subscribe to that slice alone.
   */
  getTriggerProps: (props: TabsTriggerProps) => T["button"];
  /**
   * Props of one `role="tabpanel"` `<div>`. They depend only on `selectTabsContentState(
   * snapshot, props.value)` and on `props`, so a panel can subscribe to that slice alone.
   * `forceMount` only decides `hidden`: the adapter decides whether the panel is mounted. A panel
   * that is not selected is `hidden` only while `forceMount` keeps it mounted, so a panel that
   * is leaving without `forceMount` stays visible for its exit animation.
   */
  getContentProps: (props: TabsContentProps) => T["element"];
}

/** The id of the root and of the list, from `props.id` merged with `props.ids`. */
export function getTabsIds(props: {
  id?: string;
  ids?: Partial<Record<Extract<TabsPart, "root" | "list">, string>>;
}): Record<Extract<TabsPart, "root" | "list">, string> {
  return { ...createIds(props.id ?? "tabs", ["root", "list"] as const), ...props.ids };
}

/**
 * The id of the trigger of the tab `value`. It derives from `props.id`, not from `ids.root`, so
 * overriding the root id leaves the references between triggers and panels intact.
 */
export function getTabsTriggerId(props: { id?: string }, value: string): string {
  return createItemId(props.id ?? "tabs", "trigger", value);
}

/** The id of the panel of the tab `value`. See {@link getTabsTriggerId}. */
export function getTabsContentId(props: { id?: string }, value: string): string {
  return createItemId(props.id ?? "tabs", "content", value);
}

/** The structural slice of a DOM focus event the focus handlers read. */
interface FocusLikeEvent {
  target: EventTarget | null;
  currentTarget: EventTarget | null;
  relatedTarget?: EventTarget | null;
}

/** The structural slice of a DOM keyboard event the trigger handler reads. */
interface KeyLikeEvent extends ListKeyEvent {
  currentTarget: EventTarget | null;
  preventDefault: () => void;
}

/**
 * The enabled triggers of the list mounted at `list`, in DOM order, without the triggers of a
 * tabs component nested inside it.
 */
function queryTabsTriggers(list: HTMLElement | null | undefined): HTMLElement[] {
  return queryListItems(list, tabsAnatomy.trigger.selector, {
    rootSelector: tabsAnatomy.list.selector,
  });
}

/**
 * Connects a tabs service to framework props. The list is a `role="tablist"` `<div>`, every
 * trigger a native `<button role="tab">`, and every panel a `role="tabpanel"` `<div>`.
 *
 * Focus uses a roving tabindex. While focus is outside the list the list is the only tab stop,
 * and when it receives focus it forwards it to the active tab, or to the first enabled tab.
 * While a trigger has focus, that trigger is the only tab stop, and Tab leaves the list for the
 * active panel, which is focusable. The arrow keys, Home, and End move focus between the enabled
 * triggers, which the handlers read from the DOM in order. With `activationMode` `automatic` a
 * trigger that receives focus also selects its tab.
 *
 * @example
 * ```ts
 * const api = connectTabs(service, normalizeProps);
 * api.getListProps(); // { role: "tablist", tabIndex: 0, … }
 * api.getTriggerProps({ value: "account" }); // { role: "tab", "aria-selected": true, … }
 * api.getContentProps({ value: "account" }); // { role: "tabpanel", tabIndex: 0, … }
 * ```
 */
export function connectTabs<T extends PropTypes>(
  service: TabsService,
  normalize: NormalizeProps<T>,
): TabsApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const orientation = props.orientation ?? tabsDefaults.orientation;
  const ids = getTabsIds(props);

  /** Moves focus to the trigger a key press lands on. Reads the live props and the DOM. */
  const moveFocus = (event: KeyLikeEvent) => {
    const live = service.getSnapshot().props;
    const move = getListMove(event, {
      orientation: live.orientation ?? tabsDefaults.orientation,
      dir: live.dir ?? "ltr",
    });
    if (!move) return;
    event.preventDefault();
    const current = event.currentTarget instanceof Element ? event.currentTarget : null;
    const next = getNextListItem(queryTabsTriggers(service.refs.list), current, move, {
      loop: live.loop ?? tabsDefaults.loop,
    });
    if (next !== current) next?.focus();
  };

  return {
    value: getTabsValue(context, props),
    orientation,
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    getRootProps: () =>
      normalize.element({
        ...tabsAnatomy.root.attrs(),
        id: ids.root,
        dir: props.dir ?? "ltr",
        "data-orientation": orientation,
      }),
    getListProps: () =>
      normalize.element({
        ...tabsAnatomy.list.attrs(),
        id: ids.list,
        role: "tablist",
        // The list is the tab stop only while no trigger has focus; then it forwards focus.
        tabIndex: context.focusedValue !== null ? -1 : 0,
        "aria-orientation": orientation,
        "data-orientation": orientation,
        ref: service.ref("list"),
        onFocus: (event: FocusLikeEvent) => {
          // React's onFocus bubbles from the triggers; only focus on the list itself is forwarded.
          if (event.target !== event.currentTarget) return;
          const live = service.getSnapshot();
          const active = getTabsValue(live.context, live.props);
          getListEntryItem(
            queryTabsTriggers(service.refs.list),
            (trigger) => active !== null && getListItemValue(trigger) === active,
          )?.focus();
        },
      }),
    getTriggerProps: ({ value: triggerValue, disabled }) => {
      const state = selectTabsTriggerState(snapshot, triggerValue);
      const isDisabled = Boolean(disabled);
      return normalize.button({
        ...tabsAnatomy.trigger.attrs(),
        id: getTabsTriggerId(props, triggerValue),
        type: "button",
        role: "tab",
        disabled: isDisabled || undefined,
        tabIndex: state.focused && !isDisabled ? 0 : -1,
        "aria-selected": state.active,
        "aria-controls": state.contentRendered ? getTabsContentId(props, triggerValue) : undefined,
        "data-state": state.active ? "active" : "inactive",
        "data-disabled": dataIf(isDisabled),
        "data-orientation": state.orientation,
        "data-value": triggerValue,
        ref: service.ref(`trigger:${triggerValue}`, (rendered) => {
          service.send({ type: "TRIGGER_RENDERED", value: triggerValue, rendered });
        }),
        onFocus: () => {
          service.send({ type: "FOCUS", value: triggerValue });
          if (isDisabled) return;
          const { activationMode = tabsDefaults.activationMode } = service.getSnapshot().props;
          if (activationMode === "automatic") {
            service.send({ type: "SELECT", value: triggerValue });
          }
        },
        // On the trigger, not the list: `blur` does not bubble outside React, and every adapter
        // must see focus leave the list the same way.
        onBlur: (event: FocusLikeEvent) => {
          const next = event.relatedTarget;
          const list = service.refs.list;
          if (list && next instanceof Node && list.contains(next)) return;
          service.send({ type: "BLUR" });
        },
        onClick: (event: { currentTarget: { focus: () => void } }) => {
          if (isDisabled) return;
          // Safari does not focus a button on click; the clicked trigger must become the tab stop.
          event.currentTarget.focus();
          service.send({ type: "SELECT", value: triggerValue });
        },
        onKeyDown: moveFocus,
      });
    },
    getContentProps: ({ value: contentValue, forceMount }) => {
      const state = selectTabsContentState(snapshot, contentValue);
      return normalize.element({
        ...tabsAnatomy.content.attrs(),
        id: getTabsContentId(props, contentValue),
        role: "tabpanel",
        // Focusable, so a keyboard user can reach a panel that holds no focusable element.
        tabIndex: 0,
        // Only a panel that `forceMount` keeps in the DOM must be hidden. Without it the panel is
        // unmounted once its exit animation ends, and `hidden` (display: none) would cancel it.
        hidden: forceMount && !state.active ? true : undefined,
        "aria-labelledby": state.triggerRendered
          ? getTabsTriggerId(props, contentValue)
          : undefined,
        "data-state": state.active ? "active" : "inactive",
        "data-orientation": state.orientation,
        ref: service.ref(`content:${contentValue}`, (rendered) => {
          service.send({ type: "CONTENT_RENDERED", value: contentValue, rendered });
        }),
      });
    },
  };
}
