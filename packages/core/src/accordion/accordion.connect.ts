import { accordionAnatomy, type AccordionPart, type Orientation } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds, createItemId } from "../platform/ids.js";
import { getListMove, getNextListItem, queryListItems } from "../platform/list-navigation.js";
import type { ListKeyEvent } from "../platform/list-navigation.js";
import { dataIf } from "../types.js";
import {
  getAccordionValue,
  selectAccordionItemState,
  type AccordionService,
} from "./accordion.machine.js";
import {
  accordionDefaults,
  type AccordionContentOptions,
  type AccordionItemOptions,
} from "./accordion.types.js";

/** The api of an accordion: its state, the setters, and the props of each part. */
export interface AccordionApi<T extends PropTypes = DictPropTypes> {
  /** The values of the open items, an array whether `multiple` is set or not. */
  value: string[];
  /** Any number of items can be open; otherwise at most one. */
  multiple: boolean;
  /** The whole accordion is disabled. */
  disabled: boolean;
  /** The axis the arrow keys move along. */
  orientation: Orientation;
  /**
   * Requests a value, as a controlled parent would. Works while disabled. It is not normalized:
   * without `multiple`, pass at most one value.
   */
  setValue: (value: string[]) => void;
  /**
   * Toggles the item `itemValue` as a user would: without `multiple` it closes the other items.
   * Ignored while the accordion is disabled. It cannot know whether the item itself is disabled.
   */
  toggle: (itemValue: string) => void;
  /** Props of the root `<div>`. They depend only on the accordion's props. */
  getRootProps: () => T["element"];
  /**
   * Props of one item `<div>`. Like every item part, they depend only on
   * `selectAccordionItemState(snapshot, options.value)` and on `options`, so a part can
   * subscribe to that slice alone.
   */
  getItemProps: (options: AccordionItemOptions) => T["element"];
  /** Props of the heading around one trigger. The level is the adapter's `render` / `as`. */
  getHeaderProps: (options: AccordionItemOptions) => T["element"];
  /** Props of one trigger `<button>`. */
  getTriggerProps: (options: AccordionItemOptions) => T["button"];
  /**
   * Props of one `role="region"` content `<div>`. `forceMount` only decides `hidden`: the
   * adapter decides whether the content is mounted. A closed content is `hidden` only while
   * `forceMount` keeps it mounted, so a content that is leaving without `forceMount` stays
   * visible for its exit animation.
   */
  getContentProps: (options: AccordionContentOptions) => T["element"];
  /**
   * Props of the layout wrapper inside one content. A body has no state of its own: the options
   * are accepted so every item part is called the same way, and are not read.
   */
  getBodyProps: (options: AccordionItemOptions) => T["element"];
}

/** The id of the root, from `props.id` merged with `props.ids`. */
export function getAccordionIds(props: {
  id?: string;
  ids?: Partial<Record<Extract<AccordionPart, "root">, string>>;
}): Record<Extract<AccordionPart, "root">, string> {
  return { ...createIds(props.id ?? "accordion", ["root"] as const), ...props.ids };
}

/**
 * The id of the trigger of the item `value`. It derives from `props.id`, not from `ids.root`, so
 * overriding the root id leaves the references between triggers and contents intact.
 */
export function getAccordionTriggerId(props: { id?: string }, value: string): string {
  return createItemId(props.id ?? "accordion", "trigger", value);
}

/** The id of the content of the item `value`. See {@link getAccordionTriggerId}. */
export function getAccordionContentId(props: { id?: string }, value: string): string {
  return createItemId(props.id ?? "accordion", "content", value);
}

/** The structural slice of a DOM keyboard event the trigger handler reads. */
interface KeyLikeEvent extends ListKeyEvent {
  currentTarget: EventTarget | null;
  preventDefault: () => void;
}

/**
 * Connects an accordion service to framework props. Every item is a `<div>` holding a heading
 * with a native `<button>` trigger and a `role="region"` content.
 *
 * Every enabled trigger is a tab stop: there is no roving tabindex and no focus state. The arrow
 * keys, Home, and End are a shortcut that moves focus between the enabled triggers, which the
 * handler reads from the DOM in order, without the triggers of an accordion nested inside a
 * content. Enter and Space need no handler: the native button turns them into a click.
 *
 * @example
 * ```ts
 * const api = connectAccordion(service, normalizeProps);
 * api.getTriggerProps({ value: "shipping" }); // { "aria-expanded": false, type: "button", … }
 * api.getContentProps({ value: "shipping", forceMount: true }); // { role: "region", hidden: true, … }
 * ```
 */
export function connectAccordion<T extends PropTypes>(
  service: AccordionService,
  normalize: NormalizeProps<T>,
): AccordionApi<T> {
  const snapshot = service.getSnapshot();
  const { context, props } = snapshot;
  const disabled = Boolean(props.disabled ?? accordionDefaults.disabled);
  const orientation = props.orientation ?? accordionDefaults.orientation;
  const ids = getAccordionIds(props);

  /** Moves focus to the trigger a key press lands on. Reads the live props and the DOM. */
  const moveFocus = (event: KeyLikeEvent) => {
    const live = service.getSnapshot().props;
    const move = getListMove(event, {
      orientation: live.orientation ?? accordionDefaults.orientation,
      dir: live.dir ?? "ltr",
    });
    if (!move) return;
    event.preventDefault();
    const current = event.currentTarget instanceof Element ? event.currentTarget : null;
    const triggers = queryListItems(service.refs.root, accordionAnatomy.trigger.selector, {
      rootSelector: accordionAnatomy.root.selector,
    });
    const next = getNextListItem(triggers, current, move, {
      loop: live.loop ?? accordionDefaults.loop,
    });
    if (next !== current) next?.focus();
  };

  return {
    value: getAccordionValue(context, props),
    multiple: props.multiple ?? accordionDefaults.multiple,
    disabled,
    orientation,
    setValue: (next) => {
      service.send({ type: "SET_VALUE", value: next });
    },
    toggle: (itemValue) => {
      service.send({ type: "TOGGLE", value: itemValue });
    },
    getRootProps: () =>
      normalize.element({
        ...accordionAnatomy.root.attrs(),
        id: ids.root,
        dir: props.dir ?? "ltr",
        "data-orientation": orientation,
        "data-disabled": dataIf(disabled),
        ref: service.ref("root"),
      }),
    getItemProps: ({ value, disabled: itemDisabled }) => {
      const state = selectAccordionItemState(snapshot, value);
      return normalize.element({
        ...accordionAnatomy.item.attrs(),
        "data-state": state.open ? "open" : "closed",
        "data-disabled": dataIf(state.accordionDisabled || Boolean(itemDisabled)),
        "data-orientation": state.orientation,
      });
    },
    getHeaderProps: ({ value }) => {
      const state = selectAccordionItemState(snapshot, value);
      return normalize.element({
        ...accordionAnatomy.header.attrs(),
        "data-state": state.open ? "open" : "closed",
      });
    },
    getTriggerProps: ({ value, disabled: itemDisabled }) => {
      const state = selectAccordionItemState(snapshot, value);
      const isDisabled = state.accordionDisabled || Boolean(itemDisabled);
      return normalize.button({
        ...accordionAnatomy.trigger.attrs(),
        id: getAccordionTriggerId(props, value),
        type: "button",
        disabled: isDisabled || undefined,
        "aria-expanded": state.open,
        // The content is optional and unmounted while closed: reference it only while it exists.
        "aria-controls": state.contentRendered ? getAccordionContentId(props, value) : undefined,
        "data-state": state.open ? "open" : "closed",
        "data-disabled": dataIf(isDisabled),
        "data-orientation": state.orientation,
        "data-value": value,
        ref: service.ref(`trigger:${value}`, (rendered) => {
          service.send({ type: "TRIGGER_RENDERED", value, rendered });
        }),
        // No Enter or Space handler: the native button turns them into this click. The item's own
        // `disabled` is read here because the machine only knows the accordion's.
        onClick: () => {
          if (isDisabled) return;
          service.send({ type: "TOGGLE", value });
        },
        onKeyDown: moveFocus,
      });
    },
    getContentProps: ({ value, disabled: itemDisabled, forceMount }) => {
      const state = selectAccordionItemState(snapshot, value);
      return normalize.element({
        ...accordionAnatomy.content.attrs(),
        id: getAccordionContentId(props, value),
        role: "region",
        // Only a content that `forceMount` keeps in the DOM must be hidden. Without it the content
        // is unmounted once its exit animation ends, and `hidden` (display: none) would cancel it.
        hidden: forceMount && !state.open ? true : undefined,
        "aria-labelledby": state.triggerRendered ? getAccordionTriggerId(props, value) : undefined,
        "data-state": state.open ? "open" : "closed",
        "data-disabled": dataIf(state.accordionDisabled || Boolean(itemDisabled)),
        "data-orientation": state.orientation,
        ref: service.ref(`content:${value}`, (rendered) => {
          service.send({ type: "CONTENT_RENDERED", value, rendered });
        }),
      });
    },
    getBodyProps: () =>
      normalize.element({
        ...accordionAnatomy.body.attrs(),
      }),
  };
}
