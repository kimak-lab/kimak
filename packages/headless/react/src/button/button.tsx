"use client";

import { useId, type ComponentProps } from "react";
import {
  connectButton,
  createButtonMachine,
  machinePropKeys,
  splitProps,
  type ButtonApi,
  type ButtonProps as CoreButtonProps,
  type ButtonService,
} from "@kimak/core";
import { buttonSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

const BUTTON_MACHINE_KEYS = machinePropKeys(buttonSpec);

const [ButtonServiceContext, useButtonService] = createServiceContext<ButtonService>("Button");

function useButtonApi(service: ButtonService): ButtonApi<ReactPropTypes> {
  useSnapshot(service);
  return connectButton(service, normalizeProps);
}

/**
 * Props of {@link ButtonRoot}: the button machine props (`disabled`, `loading`,
 * `focusableWhenDisabled`, `type`, `onPress`, …), the native `<button>` attributes, and `render`.
 */
export interface ButtonRootProps
  extends
    Omit<ComponentProps<"button">, "type" | "color" | "dir" | "value">,
    CoreButtonProps,
    WithRender {}

/**
 * Renders the `<button>` and runs the button machine. `loading` and `focusableWhenDisabled`
 * keep it in the tab order; `render={<a href />}` turns it into a link.
 */
export function ButtonRoot({ children, render, ...props }: ButtonRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, BUTTON_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createButtonMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = useButtonApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <ButtonServiceContext value={service}>
      <Primitive.button render={render} {...rootProps}>
        {children}
      </Primitive.button>
    </ButtonServiceContext>
  );
}

/** Props of {@link ButtonIndicator}: the native `<span>` attributes and `render`. */
export type ButtonIndicatorProps = WithRender<ComponentProps<"span">>;

/**
 * Renders a `<span>` hidden from assistive technology that shows the loading state
 * (`data-loading`). Style it as a spinner; it must be inside {@link ButtonRoot}.
 */
export function ButtonIndicator({ render, ...props }: ButtonIndicatorProps) {
  const api = useButtonApi(useButtonService());
  const indicatorProps = useMergedProps(api.getIndicatorProps(), props);
  return <Primitive.span render={render} {...indicatorProps} />;
}
