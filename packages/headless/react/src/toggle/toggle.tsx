"use client";

import { useId, type ComponentProps } from "react";
import {
  connectToggle,
  createToggleMachine,
  machinePropKeys,
  splitProps,
  type ToggleApi,
  type ToggleProps as CoreToggleProps,
  type ToggleService,
} from "@kimak/core";
import { toggleSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

const TOGGLE_MACHINE_KEYS = machinePropKeys(toggleSpec);

const [ToggleServiceContext, useToggleService] = createServiceContext<ToggleService>("Toggle");

function useToggleApi(service: ToggleService): ToggleApi<ReactPropTypes> {
  useSnapshot(service);
  return connectToggle(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link ToggleRoot} (`pressed`, `disabled`, `setPressed`,
 * `toggle`, and `getRootProps`) and re-renders the caller when it changes.
 *
 * @example
 * ```tsx
 * function Icon() {
 *   const { pressed } = useToggle();
 *   return pressed ? <VolumeOffIcon /> : <VolumeIcon />;
 * }
 * ```
 */
export function useToggle(): ToggleApi<ReactPropTypes> {
  return useToggleApi(useToggleService());
}

/**
 * Props of {@link ToggleRoot}: the toggle machine props (`pressed`, `defaultPressed`,
 * `onPressedChange`, `disabled`, …), the native `<button>` attributes, and `render`.
 */
export interface ToggleRootProps
  extends Omit<ComponentProps<"button">, "type" | "dir">, CoreToggleProps, WithRender {}

/**
 * Renders the `<button aria-pressed>` and runs the toggle machine. Click, Space, and Enter turn
 * it on or off. Children inside it can read the state with {@link useToggle}.
 */
export function ToggleRoot({ children, render, ...props }: ToggleRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, TOGGLE_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createToggleMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = useToggleApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <ToggleServiceContext value={service}>
      <Primitive.button render={render} {...rootProps}>
        {children}
      </Primitive.button>
    </ToggleServiceContext>
  );
}
