"use client";

import { useCallback, useId, type ComponentProps } from "react";
import {
  connectTabs,
  createTabsMachine,
  machinePropKeys,
  selectTabsContentState,
  selectTabsTriggerState,
  splitProps,
  type Snapshot,
  type TabsApi,
  type TabsContentProps as CoreTabsContentProps,
  type TabsContext,
  type TabsProps as CoreTabsProps,
  type TabsService,
  type TabsTriggerProps as CoreTabsTriggerProps,
} from "@kimak/core";
import { tabsSpec } from "@kimak/spec";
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

const TABS_MACHINE_KEYS = machinePropKeys(tabsSpec);

const [TabsServiceContext, useTabsService] = createServiceContext<TabsService>("Tabs");

function useTabsApi(service: TabsService): TabsApi<ReactPropTypes> {
  useSnapshot(service);
  return connectTabs(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link TabsRoot} (`value`, `orientation`, `setValue`, and the
 * part prop getters) and re-renders the caller on every change, focus moves included. Triggers
 * and panels do not use it: they subscribe to their own slice.
 *
 * @example
 * ```tsx
 * function Summary() {
 *   const { value } = useTabs();
 *   return <output>{value ?? "No tab selected"}</output>;
 * }
 * ```
 */
export function useTabs(): TabsApi<ReactPropTypes> {
  return useTabsApi(useTabsService());
}

/**
 * Props of {@link TabsRoot}: the tabs machine props (`value`, `defaultValue`, `onValueChange`,
 * `orientation`, `loop`, `activationMode`, …), the native `<div>` attributes, and `render`.
 */
export interface TabsRootProps
  extends Omit<ComponentProps<"div">, "dir" | "defaultValue">, CoreTabsProps, WithRender {}

/**
 * Renders the root `<div>` and runs the tabs machine. Give it a `defaultValue` (or a `value`):
 * without one no tab is selected and no panel shows.
 *
 * It does not subscribe to the machine state: its props depend only on the props it is given,
 * so selecting a tab or moving focus does not re-render it.
 */
export function TabsRoot({ children, render, ...props }: TabsRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, TABS_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createTabsMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = connectTabs(service, normalizeProps);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <TabsServiceContext value={service}>
      <Primitive.div render={render} {...rootProps}>
        {children}
      </Primitive.div>
    </TabsServiceContext>
  );
}

/** Props of {@link TabsList}: the native `<div>` attributes and `render`. */
export type TabsListProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `role="tablist"` `<div>` that holds the triggers. While focus is outside it, it is
 * the list's only tab stop and forwards focus to the active tab, or to the first enabled tab.
 * Name it with `aria-label` or `aria-labelledby`.
 */
export function TabsList({ render, ...props }: TabsListProps) {
  const api = useTabsApi(useTabsService());
  const listProps = useMergedProps(api.getListProps(), props);
  return <Primitive.div render={render} {...listProps} />;
}

/**
 * Props of {@link TabsTrigger}: `value`, `disabled`, the native `<button>` attributes, and
 * `render`.
 */
export interface TabsTriggerProps
  extends
    Omit<ComponentProps<"button">, "type" | "value" | "disabled">,
    CoreTabsTriggerProps,
    WithRender {}

/**
 * Renders one `<button role="tab">`. Click, Space, and Enter select its tab, and so does focus
 * while `activationMode` is `automatic`; the arrow keys, Home, and End move focus to the other
 * enabled triggers.
 *
 * It re-renders only when its own slice of the tabs changes (selected, focused, whether its panel
 * is rendered, and the orientation), so selecting a tab does not re-render the other triggers.
 */
export function TabsTrigger({ value, disabled, render, ...props }: TabsTriggerProps) {
  const service = useTabsService();
  const selectTriggerState = useCallback(
    (snapshot: Snapshot<TabsContext, CoreTabsProps>) => selectTabsTriggerState(snapshot, value),
    [value],
  );
  useSelector(service, selectTriggerState);
  const api = connectTabs(service, normalizeProps);
  const triggerProps = useMergedProps(api.getTriggerProps({ value, disabled }), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/**
 * Props of {@link TabsContent}: `value`, `forceMount`, the native `<div>` attributes, and
 * `render`.
 */
export interface TabsContentProps
  extends Omit<ComponentProps<"div">, "value">, CoreTabsContentProps, WithRender {}

/**
 * Renders the `role="tabpanel"` `<div>` of one tab. It is rendered only while its tab is
 * selected, and it stays mounted for its exit animation (`data-state="inactive"`). With
 * `forceMount` it stays in the DOM, `hidden`, while the tab is not selected.
 *
 * It re-renders only when its own slice of the tabs changes (selected, whether its trigger is
 * rendered, and the orientation).
 */
export function TabsContent({ value, forceMount, render, ...props }: TabsContentProps) {
  const service = useTabsService();
  const selectContentState = useCallback(
    (snapshot: Snapshot<TabsContext, CoreTabsProps>) => selectTabsContentState(snapshot, value),
    [value],
  );
  const { active } = useSelector(service, selectContentState);
  const presence = usePresence(active, { forceMount });
  const api = connectTabs(service, normalizeProps);
  const contentProps = useMergedProps(api.getContentProps({ value, forceMount }), props, {
    ref: presence.ref,
  });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}
