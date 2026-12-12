"use client";

import { useId, useLayoutEffect, type ComponentProps } from "react";
import {
  bindFieldControl,
  connectSwitch,
  createSwitchMachine,
  machinePropKeys,
  splitProps,
  trackSwitch,
  type SwitchApi,
  type SwitchProps as CoreSwitchProps,
  type SwitchService,
} from "@kimak/core";
import { switchSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

const SWITCH_MACHINE_KEYS = machinePropKeys(switchSpec);

const [SwitchServiceContext, useSwitchService] = createServiceContext<SwitchService>("Switch");

function useSwitchApi(service: SwitchService): SwitchApi<ReactPropTypes> {
  useSnapshot(service);
  return connectSwitch(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link SwitchRoot} (`checked`, `disabled`, `readOnly`,
 * `required`, `invalid`, `setChecked`, `toggle`, and the part prop getters) and re-renders the
 * caller when it changes.
 *
 * @example
 * ```tsx
 * function ThumbIcon() {
 *   const { checked } = useSwitch();
 *   return checked ? <SunIcon /> : <MoonIcon />;
 * }
 * ```
 */
export function useSwitch(): SwitchApi<ReactPropTypes> {
  return useSwitchApi(useSwitchService());
}

/**
 * Props of the hidden input, passed through {@link SwitchRootProps.hiddenInputProps}. Its
 * `type`, `checked`, and `defaultChecked` belong to the switch.
 */
export type SwitchHiddenInputProps = Omit<
  ComponentProps<"input">,
  "type" | "checked" | "defaultChecked"
>;

/**
 * Props of {@link SwitchRoot}: the switch machine props (`checked`, `defaultChecked`,
 * `onCheckedChange`, `name`, `value`, `form`, `required`, `disabled`, `readOnly`, `invalid`, …),
 * the native `<button>` attributes, `render`, and `hiddenInputProps`.
 */
export interface SwitchRootProps
  extends
    Omit<ComponentProps<"button">, "type" | "dir" | "name" | "value" | "form" | "defaultChecked">,
    CoreSwitchProps,
    WithRender {
  /**
   * Props for the hidden native input the root renders after itself, such as the `ref` and
   * `onChange` of a form library's `register()`. User toggles reach its `onChange`.
   */
  hiddenInputProps?: SwitchHiddenInputProps;
}

/**
 * Renders the `<button role="switch">` and, right after it, the visually hidden native
 * `<input type="checkbox">` that submits, resets, and validates with the form. Runs the switch
 * machine and provides it to the parts inside (the thumb).
 *
 * Inside a `FieldRoot` it is the field's control: the field's label points at it, the field's
 * description and error describe it, and it inherits `disabled`, `invalid`, `required`, and
 * `readOnly` unless it sets them itself.
 */
export function SwitchRoot({ children, render, hiddenInputProps, ...props }: SwitchRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, SWITCH_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const field = useFieldControl();
  const bound = bindFieldControl(field, machineProps, { part: "root" });
  const service = useMachine(createSwitchMachine, {
    ...bound.props,
    dir,
    id: bound.props.id ?? reactId,
  });
  const api = useSwitchApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps, bound.attrs);
  const inputProps = useMergedProps(api.getHiddenInputProps(), hiddenInputProps);

  // The owning form is looked up once per run, so a new `form` id restarts the effect.
  useLayoutEffect(() => trackSwitch(service), [service, bound.props.form]);

  return (
    <SwitchServiceContext value={service}>
      <Primitive.button render={render} {...rootProps}>
        {children}
      </Primitive.button>
      {/* After the root, so a wrapping <label> activates the root, its first labelable
          descendant. Outside the button, because a button cannot contain an input. */}
      <input {...inputProps} />
    </SwitchServiceContext>
  );
}

/** Props of {@link SwitchThumb}: the native `<span>` attributes and `render`. */
export type SwitchThumbProps = WithRender<ComponentProps<"span">>;

/**
 * Renders the `<span>` thumb inside {@link SwitchRoot}, in both states (`data-state`). The
 * Tailwind recipe slides it to the end of the root while the switch is on. It may hold an icon,
 * and it is hidden from assistive technology.
 */
export function SwitchThumb({ render, ...props }: SwitchThumbProps) {
  const api = useSwitchApi(useSwitchService());
  const thumbProps = useMergedProps(api.getThumbProps(), props);
  return <Primitive.span render={render} {...thumbProps} />;
}
