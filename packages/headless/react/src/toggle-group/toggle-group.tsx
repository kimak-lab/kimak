"use client";

import { useCallback, useId, type ComponentProps } from "react";
import {
  connectToggleGroup,
  createToggleGroupMachine,
  machinePropKeys,
  selectToggleGroupItemState,
  splitProps,
  type Snapshot,
  type ToggleGroupApi,
  type ToggleGroupContext,
  type ToggleGroupItemProps as CoreToggleGroupItemProps,
  type ToggleGroupProps as CoreToggleGroupProps,
  type ToggleGroupService,
} from "@kimak/core";
import { toggleGroupSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";

const TOGGLE_GROUP_MACHINE_KEYS = machinePropKeys(toggleGroupSpec);

const [ToggleGroupServiceContext, useToggleGroupService] =
  createServiceContext<ToggleGroupService>("ToggleGroup");

function useToggleGroupApi(service: ToggleGroupService): ToggleGroupApi<ReactPropTypes> {
  useSnapshot(service);
  return connectToggleGroup(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link ToggleGroupRoot} (`value`, `multiple`, `disabled`,
 * `orientation`, `setValue`, `toggle`, and the part prop getters) and re-renders the caller on
 * every change, focus moves included. Items do not use it: they subscribe to their own slice.
 *
 * @example
 * ```tsx
 * function Summary() {
 *   const { value } = useToggleGroup();
 *   return <output>{value.join(", ") || "None"}</output>;
 * }
 * ```
 */
export function useToggleGroup(): ToggleGroupApi<ReactPropTypes> {
  return useToggleGroupApi(useToggleGroupService());
}

/**
 * Props of {@link ToggleGroupRoot}: the toggle group machine props (`multiple`, `value`,
 * `defaultValue`, `onValueChange`, `disabled`, `orientation`, `loop`, …), the native `<div>`
 * attributes, and `render`.
 */
export interface ToggleGroupRootProps
  extends Omit<ComponentProps<"div">, "dir" | "defaultValue">, CoreToggleGroupProps, WithRender {}

/**
 * Renders the `role="group"` `<div>` and runs the toggle group machine. While focus is outside
 * the group it is the group's only tab stop and forwards focus to the first pressed item, or to
 * the first enabled item. Name it with `aria-label` or `aria-labelledby`.
 */
export function ToggleGroupRoot({ children, render, ...props }: ToggleGroupRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, TOGGLE_GROUP_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createToggleGroupMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = useToggleGroupApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <ToggleGroupServiceContext value={service}>
      <Primitive.div render={render} {...rootProps}>
        {children}
      </Primitive.div>
    </ToggleGroupServiceContext>
  );
}

/**
 * Props of {@link ToggleGroupItem}: `value`, `disabled`, the native `<button>` attributes, and
 * `render`.
 */
export interface ToggleGroupItemProps
  extends
    Omit<ComponentProps<"button">, "type" | "value" | "disabled">,
    CoreToggleGroupItemProps,
    WithRender {}

/**
 * Renders one `<button aria-pressed>` of the group. Click, Space, and Enter turn it on or off;
 * the arrow keys, Home, and End move focus to the other enabled items.
 *
 * It re-renders only when its own slice of the group changes (pressed, focused, the group's
 * `disabled` and `orientation`), so pressing an item or moving focus does not re-render the
 * other items.
 */
export function ToggleGroupItem({ value, disabled, render, ...props }: ToggleGroupItemProps) {
  const service = useToggleGroupService();
  const selectItemState = useCallback(
    (snapshot: Snapshot<ToggleGroupContext, CoreToggleGroupProps>) =>
      selectToggleGroupItemState(snapshot, value),
    [value],
  );
  useSelector(service, selectItemState);
  const api = connectToggleGroup(service, normalizeProps);
  const itemProps = useMergedProps(api.getItemProps({ value, disabled }), props);
  return <Primitive.button render={render} {...itemProps} />;
}
