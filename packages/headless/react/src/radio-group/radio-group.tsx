"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  type ComponentProps,
} from "react";
import {
  bindFieldControl,
  connectRadioGroup,
  createRadioGroupMachine,
  machinePropKeys,
  selectRadioGroupItemState,
  splitProps,
  trackRadioGroup,
  type RadioGroupApi,
  type RadioGroupContext as CoreRadioGroupContext,
  type RadioGroupItemProps as CoreRadioGroupItemProps,
  type RadioGroupProps as CoreRadioGroupProps,
  type RadioGroupService,
  type Snapshot,
} from "@kimak/core";
import { radioGroupSpec } from "@kimak/spec";
import { createServiceContext } from "../create-service-context.js";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { normalizeProps, type ReactPropTypes } from "../normalize-props.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useSelector } from "../use-selector.js";
import { useSnapshot } from "../use-snapshot.js";

const RADIO_GROUP_MACHINE_KEYS = machinePropKeys(radioGroupSpec);

const [RadioGroupServiceContext, useRadioGroupService] =
  createServiceContext<RadioGroupService>("RadioGroup");

/** What an item shares with its indicator: the item's own props, memoized by the item. */
const RadioGroupItemContext = createContext<CoreRadioGroupItemProps | null>(null);
RadioGroupItemContext.displayName = "RadioGroupItemContext";

function useRadioGroupItemProps(): CoreRadioGroupItemProps {
  const item = useContext(RadioGroupItemContext);
  if (item === null) {
    throw new Error("[kimak] RadioGroupIndicator must be wrapped in RadioGroupItem");
  }
  return item;
}

function useRadioGroupApi(service: RadioGroupService): RadioGroupApi<ReactPropTypes> {
  useSnapshot(service);
  return connectRadioGroup(service, normalizeProps);
}

/**
 * Returns the api of the nearest {@link RadioGroupRoot} (`value`, `disabled`, `readOnly`,
 * `required`, `invalid`, `orientation`, `setValue`, `check`, and the part prop getters) and
 * re-renders the caller on every change, focus moves included. Items do not use it: they
 * subscribe to their own slice.
 *
 * @example
 * ```tsx
 * function Summary() {
 *   const { value } = useRadioGroup();
 *   return <output>{value || "None"}</output>;
 * }
 * ```
 */
export function useRadioGroup(): RadioGroupApi<ReactPropTypes> {
  return useRadioGroupApi(useRadioGroupService());
}

/**
 * Props of {@link RadioGroupRoot}: the radio group machine props (`value`, `defaultValue`,
 * `onValueChange`, `name`, `form`, `required`, `disabled`, `readOnly`, `invalid`, `orientation`,
 * `loop`, …), the native `<div>` attributes, and `render`.
 */
export interface RadioGroupRootProps
  extends Omit<ComponentProps<"div">, "dir" | "defaultValue">, CoreRadioGroupProps, WithRender {}

/**
 * Renders the `role="radiogroup"` `<div>` and runs the radio group machine. While focus is
 * outside the group it is the group's only tab stop and forwards focus to the checked item, or
 * to the first enabled item. Name it with `aria-label`, `aria-labelledby`, or a `FieldLabel`.
 *
 * Inside a `FieldRoot` it is the field's control: the field's label names it
 * (`aria-labelledby`, because a `div` is not labelable by `<label for>`), the field's description
 * and error describe it, and it inherits `disabled`, `invalid`, `required`, and `readOnly`
 * unless it sets them itself.
 */
export function RadioGroupRoot({ children, render, ...props }: RadioGroupRootProps) {
  const reactId = useId();
  const [machineProps, hostProps] = splitProps(props, RADIO_GROUP_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const field = useFieldControl();
  const bound = bindFieldControl(field, machineProps, { part: "root", labelable: false });
  const service = useMachine(createRadioGroupMachine, {
    ...bound.props,
    dir,
    id: bound.props.id ?? reactId,
  });
  const api = useRadioGroupApi(service);
  const rootProps = useMergedProps(api.getRootProps(), hostProps, bound.attrs);

  // One effect for the whole group: it reads the hidden inputs from the service's refs on each
  // change. The owning form is looked up once per run, so a new `form` id restarts it.
  useLayoutEffect(() => trackRadioGroup(service), [service, bound.props.form]);

  return (
    <RadioGroupServiceContext value={service}>
      <Primitive.div render={render} {...rootProps}>
        {children}
      </Primitive.div>
    </RadioGroupServiceContext>
  );
}

/**
 * Props of the hidden input, passed through {@link RadioGroupItemProps.hiddenInputProps}. Its
 * `type`, `checked`, and `defaultChecked` belong to the radio group.
 */
export type RadioGroupHiddenInputProps = Omit<
  ComponentProps<"input">,
  "type" | "checked" | "defaultChecked"
>;

/**
 * Props of {@link RadioGroupItem}: `value`, `disabled`, the native `<button>` attributes,
 * `render`, and `hiddenInputProps`.
 */
export interface RadioGroupItemProps
  extends
    Omit<ComponentProps<"button">, "type" | "value" | "disabled" | "name" | "form">,
    CoreRadioGroupItemProps,
    WithRender {
  /**
   * Props for the hidden native radio the item renders after itself, such as the `ref` and
   * `onChange` of a form library's `register()`. User checks reach its `onChange`.
   */
  hiddenInputProps?: RadioGroupHiddenInputProps;
}

/**
 * Renders one `<button role="radio">` of the group and, right after it, the visually hidden
 * native `<input type="radio">` that submits, resets, and validates with the form. Click, Space,
 * and the arrow keys check it. Pass an `id` for a `<label for>` that names it, or wrap it in a
 * `<label>`; items have no generated id.
 *
 * It re-renders only when its own slice of the group changes (checked, focused, and the group's
 * `disabled`, `readOnly`, `required`, `invalid`, `name`, and `form`), so checking an item or
 * moving focus does not re-render the other items.
 */
export function RadioGroupItem({
  value,
  disabled,
  render,
  hiddenInputProps,
  children,
  ...props
}: RadioGroupItemProps) {
  const service = useRadioGroupService();
  const selectItemState = useCallback(
    (snapshot: Snapshot<CoreRadioGroupContext, CoreRadioGroupProps>) =>
      selectRadioGroupItemState(snapshot, value),
    [value],
  );
  useSelector(service, selectItemState);
  const api = connectRadioGroup(service, normalizeProps);
  // Memoized: the indicator reads it, and a new object would re-render it with every item render.
  const item = useMemo(() => ({ value, disabled }), [value, disabled]);
  const itemProps = useMergedProps(api.getItemProps(item), props);
  const inputProps = useMergedProps(api.getHiddenInputProps(item), hiddenInputProps);

  return (
    <RadioGroupItemContext value={item}>
      <Primitive.button render={render} {...itemProps}>
        {children}
      </Primitive.button>
      {/* After the item, so a wrapping <label> activates the item, its first labelable
          descendant. Outside the button, because a button cannot contain an input. */}
      <input {...inputProps} />
    </RadioGroupItemContext>
  );
}

/** Props of {@link RadioGroupIndicator}: the native `<span>` attributes, `render`, and `forceMount`. */
export type RadioGroupIndicatorProps = WithRender<ComponentProps<"span">> & {
  /**
   * Keeps the indicator mounted while the item is unchecked.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `<span>` mark inside a {@link RadioGroupItem} while the item is checked
 * (`data-state`). Put your icon inside, or leave it empty for the Tailwind recipe to draw a dot.
 * It is hidden from assistive technology and stays mounted while unchecking until its exit
 * animation finishes.
 */
export function RadioGroupIndicator({ render, forceMount, ...props }: RadioGroupIndicatorProps) {
  const service = useRadioGroupService();
  const item = useRadioGroupItemProps();
  const selectItemState = useCallback(
    (snapshot: Snapshot<CoreRadioGroupContext, CoreRadioGroupProps>) =>
      selectRadioGroupItemState(snapshot, item.value),
    [item.value],
  );
  const state = useSelector(service, selectItemState);
  const api = connectRadioGroup(service, normalizeProps);
  const presence = usePresence(state.checked, { forceMount });
  const indicatorProps = useMergedProps(api.getIndicatorProps(item), props, {
    ref: presence.ref,
  });

  if (!presence.mounted) return null;
  return <Primitive.span render={render} {...indicatorProps} />;
}
