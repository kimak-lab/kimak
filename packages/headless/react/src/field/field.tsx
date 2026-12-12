"use client";

import { useId, type ComponentProps } from "react";
import {
  connectField,
  createFieldMachine,
  machinePropKeys,
  splitProps,
  type FieldApi,
  type FieldProps as CoreFieldProps,
  type FieldService,
} from "@kimak/core";
import { fieldSpec } from "@kimak/spec";
import { useDirection } from "../direction.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSnapshot } from "../use-snapshot.js";
import { FieldServiceContext, useFieldService } from "./field-context.js";

const FIELD_MACHINE_KEYS = machinePropKeys(fieldSpec);

function useFieldApi(service: FieldService): FieldApi<ReactPropTypes> {
  useSnapshot(service);
  return connectField(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link FieldRoot} (`invalid`, `disabled`, `required`,
 * `readOnly`, `ids`, the control binding, and the part prop getters) and re-renders the caller
 * when it changes. Throws outside a field; controls use `useFieldControl()` instead, which
 * returns `null` there.
 *
 * @example
 * ```tsx
 * function Counter({ value }: { value: string }) {
 *   const field = useField();
 *   return <span data-invalid={field.invalid || undefined}>{value.length} / 280</span>;
 * }
 * ```
 */
export function useField(): FieldApi<ReactPropTypes> {
  return useFieldApi(useFieldService());
}

/**
 * Props of {@link FieldRoot}: the field machine props (`invalid`, `disabled`, `required`,
 * `readOnly`, `ids`), the native `<div>` attributes, and `render`.
 */
export interface FieldRootProps
  extends Omit<ComponentProps<"div">, "dir">, CoreFieldProps, WithRender {}

/**
 * Renders the field's `<div>` and runs the field machine. The label, control, description,
 * and error inside it are wired to each other, and every part carries the field state
 * (`data-invalid`, `data-disabled`, `data-required`, `data-readonly`).
 */
export function FieldRoot({ children, render, ...props }: FieldRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, FIELD_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const service = useMachine(createFieldMachine, {
    ...machineProps,
    dir,
    id: machineProps.id ?? reactId,
  });
  const api = useFieldApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps);

  return (
    <FieldServiceContext value={service}>
      <Primitive.div render={render} {...rootProps}>
        {children}
      </Primitive.div>
    </FieldServiceContext>
  );
}

/** Props of {@link FieldLabel}: the native `<label>` attributes and `render`. */
export type FieldLabelProps = WithRender<ComponentProps<"label">>;

/**
 * Renders the `<label>` that points at the field's control (`for`): at the id the control was
 * given, or else at the field's control id. An `htmlFor` you pass wins.
 */
export function FieldLabel({ render, ...props }: FieldLabelProps) {
  const api = useFieldApi(useFieldService());
  const labelProps = useMergedProps(api.getLabelProps(), props);
  return <Primitive.label render={render} {...labelProps} />;
}

/** Props of {@link FieldControl}: the native `<input>` attributes and `render`. */
export type FieldControlProps = WithRender<ComponentProps<"input">>;

/**
 * Renders the field's control: an `<input>` by default, or any element through `render`. It
 * takes the id the label points at, `aria-describedby`, `aria-invalid`, and native `disabled` /
 * `required` / `readOnly`. Its own `disabled`, `required`, and `readOnly` win over the field's,
 * and so does its own `id`: the label then points at it once the control has mounted.
 *
 * Kimak controls (Input, Textarea, Checkbox, …) join the field on their own; use this part for a
 * native or third-party element.
 */
export function FieldControl({ render, ...props }: FieldControlProps) {
  const api = useFieldApi(useFieldService());
  const controlProps = useMergedProps(
    api.getControlProps({
      disabled: props.disabled,
      required: props.required,
      readOnly: props.readOnly,
    }),
    props,
  );
  return <Primitive.input render={render} {...controlProps} />;
}

/** Props of {@link FieldContent}: the native `<div>` attributes and `render`. */
export type FieldContentProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `<div>` that stacks the label, the description, and the error in one column
 * beside the control, for a horizontal field (a checkbox or a switch next to its text). It adds
 * no ARIA; the parts inside keep their wiring.
 */
export function FieldContent({ render, ...props }: FieldContentProps) {
  const api = useFieldApi(useFieldService());
  const contentProps = useMergedProps(api.getContentProps(), props);
  return <Primitive.div render={render} {...contentProps} />;
}

/** Props of {@link FieldDescription}: the native `<p>` attributes and `render`. */
export type FieldDescriptionProps = WithRender<ComponentProps<"p">>;

/** Renders the `<p>` of help text that describes the control (`aria-describedby`). */
export function FieldDescription({ render, ...props }: FieldDescriptionProps) {
  const api = useFieldApi(useFieldService());
  const descriptionProps = useMergedProps(api.getDescriptionProps(), props);
  return <Primitive.p render={render} {...descriptionProps} />;
}

/** Props of {@link FieldError}: the native `<div>` attributes, `render`, and `forceMount`. */
export type FieldErrorProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the error mounted while the field is valid. The control references it only while
   * the field is invalid.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="alert"` error message while the field is invalid. It describes the control
 * while invalid, and stays mounted until its exit animation finishes when the field turns valid.
 */
export function FieldError({ render, forceMount, ...props }: FieldErrorProps) {
  const api = useFieldApi(useFieldService());
  const presence = usePresence(api.invalid, { forceMount });
  const errorProps = useMergedProps(api.getErrorProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...errorProps} />;
}
