import { collapsibleAnatomy, type CollapsiblePart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds } from "../platform/ids.js";
import { dataIf } from "../types.js";
import {
  getCollapsibleDataState,
  isCollapsibleOpen,
  type CollapsibleService,
} from "./collapsible.machine.js";
import { collapsibleDefaults, type CollapsibleContentProps } from "./collapsible.types.js";

/** The api of a collapsible: its state, the setters, and the props of each part. */
export interface CollapsibleApi<T extends PropTypes = DictPropTypes> {
  /** The collapsible is open. */
  open: boolean;
  /** The collapsible is disabled. */
  disabled: boolean;
  /**
   * Requests an open state, as a controlled parent would. Works while disabled, and reports
   * `onOpenChange` like a user toggle.
   */
  setOpen: (open: boolean) => void;
  /** Toggles as a user click would. Ignored while disabled. */
  toggle: () => void;
  /** Props of the root `<div>`. */
  getRootProps: () => T["element"];
  /** Props of the trigger `<button>`. */
  getTriggerProps: () => T["button"];
  /**
   * Props of the content `<div>`. `forceMount` only decides `hidden`: the adapter decides whether
   * the content is mounted. Content that is not open is `hidden` only while `forceMount` keeps it
   * mounted, so content that is leaving without `forceMount` stays visible for its exit
   * animation.
   */
  getContentProps: (props?: CollapsibleContentProps) => T["element"];
}

/** The id of every collapsible part, generated from `props.id` and merged with `props.ids`. */
export function getCollapsibleIds(props: {
  id?: string;
  ids?: Partial<Record<CollapsiblePart, string>>;
}): Record<CollapsiblePart, string> {
  return { ...createIds(props.id ?? "collapsible", collapsibleAnatomy.parts), ...props.ids };
}

/**
 * Connects a collapsible service to framework props. The trigger is a native button that toggles
 * on click (so on Enter and Space), and the content is a plain `<div>` that the trigger's
 * `aria-controls` points at while it is in the DOM.
 *
 * @example
 * ```ts
 * const api = connectCollapsible(service, normalizeProps);
 * api.getTriggerProps(); // { "aria-expanded": false, "data-state": "closed", onClick, … }
 * api.getContentProps({ forceMount: true }); // { hidden: true, "data-state": "closed", … }
 * ```
 */
export function connectCollapsible<T extends PropTypes>(
  service: CollapsibleService,
  normalize: NormalizeProps<T>,
): CollapsibleApi<T> {
  const { context, props } = service.getSnapshot();
  const open = isCollapsibleOpen(context, props);
  const disabled = Boolean(props.disabled ?? collapsibleDefaults.disabled);
  const ids = getCollapsibleIds(props);
  const stateAttrs = {
    "data-state": getCollapsibleDataState(open),
    "data-disabled": dataIf(disabled),
  };

  return {
    open,
    disabled,
    setOpen: (next) => {
      service.send({ type: "SET_OPEN", open: next });
    },
    toggle: () => {
      service.send({ type: "TOGGLE" });
    },
    getRootProps: () =>
      normalize.element({
        ...collapsibleAnatomy.root.attrs(),
        ...stateAttrs,
        id: ids.root,
        dir: props.dir ?? "ltr",
      }),
    getTriggerProps: () =>
      normalize.button({
        ...collapsibleAnatomy.trigger.attrs(),
        ...stateAttrs,
        id: ids.trigger,
        type: "button",
        disabled: disabled || undefined,
        "aria-expanded": open,
        // The content is optional and unmounted while closed: reference it only while it exists.
        "aria-controls": context.contentRendered ? ids.content : undefined,
        // No key handler: the native button turns Enter and Space into this click.
        onClick: () => {
          service.send({ type: "TOGGLE" });
        },
      }),
    getContentProps: ({ forceMount } = {}) =>
      normalize.element({
        ...collapsibleAnatomy.content.attrs(),
        ...stateAttrs,
        id: ids.content,
        // Only content that `forceMount` keeps in the DOM must be hidden. Without it the content
        // is unmounted once its exit animation ends, and `hidden` (display: none) would cancel it.
        hidden: forceMount && !open ? true : undefined,
        ref: service.ref("content", (rendered) => {
          service.send({ type: "CONTENT_RENDERED", rendered });
        }),
      }),
  };
}
