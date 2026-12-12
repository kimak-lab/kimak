"use client";

import { useId, useLayoutEffect, type ComponentProps } from "react";
import {
  bindFieldControl,
  connectCheckbox,
  createCheckboxMachine,
  machinePropKeys,
  splitProps,
  trackCheckbox,
  type CheckboxApi,
  type CheckboxProps as CoreCheckboxProps,
  type CheckboxService,
} from "@kimak/core";
import { checkboxSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";

const CHECKBOX_MACHINE_KEYS = machinePropKeys(checkboxSpec);

const [CheckboxServiceContext, useCheckboxService] =
  createServiceContext<CheckboxService>("Checkbox");

function useCheckboxApi(service: CheckboxService): CheckboxApi<ReactPropTypes> {
  useSnapshot(service);
  return connectCheckbox(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link CheckboxRoot} (`checked`, `disabled`, `readOnly`,
 * `required`, `invalid`, `setChecked`, `toggle`, and the part prop getters) and re-renders the
 * caller when it changes.
 *
 * @example
 * ```tsx
 * function Mark() {
 *   const { checked } = useCheckbox();
 *   return checked === "indeterminate" ? <MinusIcon /> : <CheckIcon />;
 * }
 * ```
 */
export function useCheckbox(): CheckboxApi<ReactPropTypes> {
  return useCheckboxApi(useCheckboxService());
}

/**
 * Props of the hidden input, passed through {@link CheckboxRootProps.hiddenInputProps}. Its
 * `type`, `checked`, and `defaultChecked` belong to the checkbox.
 */
export type CheckboxHiddenInputProps = Omit<
  ComponentProps<"input">,
  "type" | "checked" | "defaultChecked"
>;

/**
 * Props of {@link CheckboxRoot}: the checkbox machine props (`checked`, `defaultChecked`,
 * `onCheckedChange`, `name`, `value`, `form`, `required`, `disabled`, `readOnly`, `invalid`, …),
 * the native `<button>` attributes, `render`, and `hiddenInputProps`.
 */
export interface CheckboxRootProps
  extends
    Omit<ComponentProps<"button">, "type" | "dir" | "name" | "value" | "form" | "defaultChecked">,
    CoreCheckboxProps,
    WithRender {
  /**
   * Props for the hidden native input the root renders after itself, such as the `ref` and
   * `onChange` of a form library's `register()`. User toggles reach its `onChange`.
   */
  hiddenInputProps?: CheckboxHiddenInputProps;
}

/**
 * Renders the `<button role="checkbox">` and, right after it, the visually hidden native
 * `<input type="checkbox">` that submits, resets, and validates with the form. Runs the checkbox
 * machine and provides it to the parts inside (the indicator).
 *
 * Inside a `FieldRoot` it is the field's control: the field's label points at it, the field's
 * description and error describe it, and it inherits `disabled`, `invalid`, `required`, and
 * `readOnly` unless it sets them itself.
 */
export function CheckboxRoot({ children, render, hiddenInputProps, ...props }: CheckboxRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, CHECKBOX_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const field = useFieldControl();
  const bound = bindFieldControl(field, machineProps, { part: "root" });
  const service = useMachine(createCheckboxMachine, {
    ...bound.props,
    dir,
    id: bound.props.id ?? reactId,
  });
  const api = useCheckboxApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps, bound.attrs);
  const inputProps = useMergedProps(api.getHiddenInputProps(), hiddenInputProps);

  // The owning form is looked up once per run, so a new `form` id restarts the effect.
  useLayoutEffect(() => trackCheckbox(service), [service, bound.props.form]);

  return (
    <CheckboxServiceContext value={service}>
      <Primitive.button render={render} {...rootProps}>
        {children}
      </Primitive.button>
      {/* After the root, so a wrapping <label> activates the root, its first labelable
          descendant. Outside the button, because a button cannot contain an input. */}
      <input {...inputProps} />
    </CheckboxServiceContext>
  );
}

/** Props of {@link CheckboxIndicator}: the native `<span>` attributes, `render`, and `forceMount`. */
export type CheckboxIndicatorProps = WithRender<ComponentProps<"span">> & {
  /**
   * Keeps the indicator mounted while unchecked.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `<span>` mark inside {@link CheckboxRoot} while the checkbox is checked or
 * indeterminate (`data-state`). Put your icon inside, or leave it empty for the Tailwind recipe
 * to draw a check or a dash. It is hidden from assistive technology and stays mounted while
 * unchecking until its exit animation finishes.
 */
export function CheckboxIndicator({ render, forceMount, ...props }: CheckboxIndicatorProps) {
  const api = useCheckboxApi(useCheckboxService());
  const presence = usePresence(api.checked !== false, { forceMount });
  const indicatorProps = useMergedProps(api.getIndicatorProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.span render={render} {...indicatorProps} />;
}
