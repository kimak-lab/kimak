"use client";

import { useContext } from "react";
import {
  createFieldControlSelector,
  type FieldContext,
  type FieldControlBinding,
  type FieldProps,
  type FieldService,
  type Snapshot,
} from "@kimak/core";
import { createServiceContext } from "../create-service-context.js";
import { useSelector } from "../use-selector.js";

// Kept apart from the parts so a control that joins a field (Input, Checkbox, …) imports the
// context and one selector, not the field parts.
/** The context that carries the field service from `FieldRoot` to its parts, and its hook. */
export const [FieldServiceContext, useFieldService] = createServiceContext<FieldService>("Field");

type MaybeFieldSnapshot = Snapshot<FieldContext | null, FieldProps | null>;

const NO_FIELD_SNAPSHOT: MaybeFieldSnapshot = { context: null, props: null };

// Stands in for the field service outside a field, so the hook below always calls
// `useSelector` and keeps the rules of hooks.
const NO_FIELD_STORE = {
  subscribe: () => () => {},
  getSnapshot: () => NO_FIELD_SNAPSHOT,
};

const selectNoField = (): FieldControlBinding | null => null;

/**
 * Returns what a form control needs to join the {@link FieldRoot} it is rendered in: the control
 * id the label points at, the field's control `ref`, the `aria-describedby` value, and the
 * `disabled` / `invalid` / `required` / `readOnly` flags. Returns `null` outside a field.
 *
 * The caller re-renders only when one of those values changes, not on every field change.
 * Pass the result to core `bindFieldControl` (controls with a machine) or
 * `getFieldControlAttrs` (native elements).
 *
 * @example
 * ```tsx
 * export function CheckboxRoot({ render, ...props }: CheckboxRootProps) {
 *   const [machineProps, hostProps] = splitProps(props, CHECKBOX_MACHINE_KEYS);
 *   const field = useFieldControl();
 *   const bound = bindFieldControl(field, machineProps, { part: "root" });
 *   const service = useMachine(createCheckboxMachine, { ...bound.props, id: bound.props.id ?? reactId });
 *   const rootProps = useMergedProps(api.getRootProps(), hostProps, bound.attrs);
 *   // …
 * }
 * ```
 */
export function useFieldControl(): FieldControlBinding | null {
  const service = useContext(FieldServiceContext);
  // One selector per field service, created once by core, so the hook does not rebuild its
  // getter on every render.
  const selector = service
    ? (createFieldControlSelector(service) as (
        snapshot: MaybeFieldSnapshot,
      ) => FieldControlBinding | null)
    : selectNoField;
  return useSelector<FieldContext | null, FieldProps | null, FieldControlBinding | null>(
    service ?? NO_FIELD_STORE,
    selector,
  );
}
