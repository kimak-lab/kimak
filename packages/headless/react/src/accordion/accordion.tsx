"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentProps,
} from "react";
import {
  accordionContentVars,
  connectAccordion,
  createAccordionMachine,
  machinePropKeys,
  selectAccordionItemState,
  splitProps,
  trackCollapsibleContent,
  type AccordionApi,
  type AccordionContext as CoreAccordionContext,
  type AccordionItemProps as CoreAccordionItemProps,
  type AccordionItemState,
  type AccordionProps as CoreAccordionProps,
  type AccordionService,
  type Snapshot,
} from "@kimak/core";
import { accordionSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";

const ACCORDION_MACHINE_KEYS = machinePropKeys(accordionSpec);

const [AccordionServiceContext, useAccordionService] =
  createServiceContext<AccordionService>("Accordion");

/** What an item shares with the parts inside it: the item's own props, memoized by the item. */
const AccordionItemContext = createContext<CoreAccordionItemProps | null>(null);
AccordionItemContext.displayName = "AccordionItemContext";

function useAccordionItemProps(): CoreAccordionItemProps {
  const item = useContext(AccordionItemContext);
  if (item === null) {
    throw new Error("[kimak] Accordion item parts must be wrapped in AccordionItem");
  }
  return item;
}

/**
 * Subscribes an item part to the slice of the accordion its item renders from, and returns that
 * slice with the api. The selector is memoized on the item's value: an inline one is a new
 * function on every render.
 */
function useAccordionItemApi(
  service: AccordionService,
  item: CoreAccordionItemProps,
): { api: AccordionApi<ReactPropTypes>; state: AccordionItemState } {
  const selectItemState = useCallback(
    (snapshot: Snapshot<CoreAccordionContext, CoreAccordionProps>) =>
      selectAccordionItemState(snapshot, item.value),
    [item.value],
  );
  const state = useSelector(service, selectItemState);
  return { api: connectAccordion(service, normalizeProps), state };
}

/**
 * Returns the api of the nearest {@link AccordionRoot} (`value`, `multiple`, `disabled`,
 * `orientation`, `setValue`, `toggle`, and the part prop getters) and re-renders the caller on
 * every change. Item parts do not use it: they subscribe to their own item's slice.
 *
 * @example
 * ```tsx
 * function OpenCount() {
 *   const { value } = useAccordion();
 *   return <output>{value.length} open</output>;
 * }
 * ```
 */
export function useAccordion(): AccordionApi<ReactPropTypes> {
  const service = useAccordionService();
  useSnapshot(service);
  return connectAccordion(service, normalizeProps);
}

/**
 * Props of {@link AccordionRoot}: the accordion machine props (`value`, `defaultValue`,
 * `onValueChange`, `multiple`, `disabled`, `orientation`, `loop`, …), the native `<div>`
 * attributes, and `render`.
 */
export interface AccordionRootProps
  extends Omit<ComponentProps<"div">, "dir" | "defaultValue">, CoreAccordionProps, WithRender {}

/**
 * Renders the root `<div>` and runs the accordion machine. The root's `id` is the component
 * `id`, so a `<label for>` or an anchor can point at it.
 *
 * It does not subscribe to the machine state: its props depend only on the props it is given, so
 * toggling an item does not re-render it.
 */
export function AccordionRoot({ children, render, ...props }: AccordionRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, ACCORDION_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createAccordionMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = connectAccordion(service, normalizeProps);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <AccordionServiceContext value={service}>
      <Primitive.div render={render} {...rootProps}>
        {children}
      </Primitive.div>
    </AccordionServiceContext>
  );
}

/**
 * Props of {@link AccordionItem}: `value`, `disabled`, the native `<div>` attributes, and
 * `render`.
 */
export interface AccordionItemProps
  extends Omit<ComponentProps<"div">, "value">, CoreAccordionItemProps, WithRender {}

/**
 * Renders one section of the accordion and shares its `value` and `disabled` with the header,
 * trigger, content, and body inside it. Those parts throw outside an item.
 *
 * It re-renders only when its own slice of the accordion changes (open, the accordion's
 * `disabled` and `orientation`, and whether its trigger and content are rendered), so toggling
 * another item does not re-render it.
 */
export function AccordionItem({ value, disabled, render, children, ...props }: AccordionItemProps) {
  const service = useAccordionService();
  // Memoized: the parts inside read it, and a new object would re-render them with every item
  // render.
  const item = useMemo(() => ({ value, disabled }), [value, disabled]);
  const { api } = useAccordionItemApi(service, item);
  const itemProps = useMergedProps(api.getItemProps(item), props);

  return (
    <AccordionItemContext value={item}>
      <Primitive.div render={render} {...itemProps}>
        {children}
      </Primitive.div>
    </AccordionItemContext>
  );
}

/**
 * Props of {@link AccordionHeader}: the native `<h3>` attributes and `render`. Render another
 * heading element with `render` to change the level.
 */
export type AccordionHeaderProps = WithRender<ComponentProps<"h3">>;

/**
 * Renders the heading that wraps a trigger, an `<h3>` by default. Its level is yours to choose:
 * `render={<h2 />}` fits the heading into the page outline.
 */
export function AccordionHeader({ render, ...props }: AccordionHeaderProps) {
  const service = useAccordionService();
  const item = useAccordionItemProps();
  const { api } = useAccordionItemApi(service, item);
  const headerProps = useMergedProps(api.getHeaderProps(item), props);
  return <Primitive.h3 render={render} {...headerProps} />;
}

/** Props of {@link AccordionTrigger}: the native `<button>` attributes and `render`. */
export type AccordionTriggerProps = WithRender<Omit<ComponentProps<"button">, "type">>;

/**
 * Renders the `<button>` that opens and closes the content of its item. Put it inside an
 * {@link AccordionHeader}. It is natively `disabled` while its item or the accordion is disabled,
 * and `aria-expanded` and `aria-controls` describe the content. The arrow keys, Home, and End
 * move focus to the other enabled triggers.
 */
export function AccordionTrigger({ render, ...props }: AccordionTriggerProps) {
  const service = useAccordionService();
  const item = useAccordionItemProps();
  const { api } = useAccordionItemApi(service, item);
  const triggerProps = useMergedProps(api.getTriggerProps(item), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/**
 * Props of {@link AccordionContent}: the native `<div>` attributes, `render`, and `forceMount`.
 */
export type AccordionContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while its item is closed, with the `hidden` attribute.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="region"` `<div>` that is shown while its item is open. It is mounted only
 * while open and stays mounted until its exit animation finishes. While it is mounted it carries
 * its natural size in `--kimak-accordion-content-height` and `--kimak-accordion-content-width`,
 * so CSS can animate to and from it. Content that is open on the first render does not animate
 * in. Put the padding in an {@link AccordionBody}: the content animates its height to zero.
 */
export function AccordionContent({ render, forceMount, ...props }: AccordionContentProps) {
  const service = useAccordionService();
  const item = useAccordionItemProps();
  const { api, state } = useAccordionItemApi(service, item);
  const presence = usePresence(state.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps({ ...item, forceMount }), props, {
    ref: presence.ref,
  });

  // Content that is open on its first render does not play its opening animation. That ends with
  // the first change of the open state: later mounts (reopening) must animate.
  const initialOpenRef = useRef(state.open);
  const changedRef = useRef(false);
  useLayoutEffect(() => {
    if (state.open !== initialOpenRef.current) changedRef.current = true;
  }, [state.open]);

  // While mounted, not only while open: the closing animation still needs the variables. The
  // effect watches `data-state` itself, so a change of the open state does not restart it.
  // Declared after the effect above, which runs first in the same commit.
  const { value } = item;
  useLayoutEffect(() => {
    const node = service.refs[`content:${value}`];
    if (!presence.mounted || !node) return undefined;
    return trackCollapsibleContent(node, {
      heightVar: accordionContentVars.height,
      widthVar: accordionContentVars.width,
      suppressInitialAnimation: initialOpenRef.current && !changedRef.current,
    });
  }, [service, value, presence.mounted]);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link AccordionBody}: the native `<div>` attributes and `render`. */
export type AccordionBodyProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the layout wrapper inside an {@link AccordionContent}. It carries the padding and the
 * text size, because the content itself animates its height down to zero and cannot hold
 * padding. It has no state of its own, so it does not subscribe to the accordion.
 */
export function AccordionBody({ render, ...props }: AccordionBodyProps) {
  const service = useAccordionService();
  const item = useAccordionItemProps();
  const api = connectAccordion(service, normalizeProps);
  const bodyProps = useMergedProps(api.getBodyProps(item), props);
  return <Primitive.div render={render} {...bodyProps} />;
}
