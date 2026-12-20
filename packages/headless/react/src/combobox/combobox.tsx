"use client";

import {
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  bindComboboxFieldControl,
  createComboboxMachine,
  machinePropKeys,
  splitProps,
  trackCombobox,
  trackComboboxInput,
  type ComboboxItemData,
  type ComboboxProps as CoreComboboxProps,
  type FieldControlLinkAttrs,
} from "@kimak/core";
import { comboboxSpec } from "@kimak/spec";
import { useDirection } from "../direction.js";
import { useFieldControl } from "../field/field-context.js";
import { Portal, type PortalProps } from "../portal.js";
import { Primitive } from "../primitive.js";
import { useMachine } from "../use-machine.js";
import { useMergedProps } from "../use-merged-props.js";
import { usePresence } from "../use-presence.js";
import type { WithRender } from "../use-render.js";
import { useTrackWhile } from "../use-track-while.js";
import {
  ComboboxFieldAttrsContext,
  ComboboxServiceContext,
  NO_FIELD_ATTRS,
  useComboboxService,
} from "./context.js";
import {
  useClearApi,
  useComboboxApi,
  useControlApi,
  useInputApi,
  usePlacementApi,
} from "./use-combobox-api.js";

const COMBOBOX_MACHINE_KEYS = machinePropKeys(comboboxSpec);

/**
 * Props of {@link ComboboxRoot}: the combobox machine props (`value`, `defaultValue`,
 * `onValueChange`, `inputValue`, `onInputValueChange`, `open`, `onOpenChange`, `items`, `multiple`,
 * `name`, `form`, `required`, `disabled`, …) and the parts.
 */
export interface ComboboxRootProps extends Omit<CoreComboboxProps, "labelledBy" | "items"> {
  /**
   * The options with their labels, in the order of the list. With it the input shows the right
   * label before the list was ever rendered (server rendering, a default value), and a
   * `ComboboxList` with an item renderer renders them narrowed by the text.
   *
   * Keep the array stable (a module constant, or memoized): a new array on every render counts
   * as a change of the combobox's props, so the parts that read it render again each time.
   */
  items?: ReadonlyArray<ComboboxItemData>;
  /** The combobox parts. */
  children?: ReactNode;
}

/**
 * Runs the combobox machine and provides it to the parts. Renders no DOM and does not re-render
 * when the list opens or closes, the highlight moves, the text changes, or a value is chosen;
 * the parts do.
 *
 * Inside a `FieldRoot` the combobox is the field's control: the field's label points at the
 * input and names it and the list, the field's description and error describe it, and it
 * inherits `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.
 *
 * The component does not filter: render the items that match the text, or give `ComboboxList` an
 * item renderer and `items` here, and it does.
 */
export function ComboboxRoot({ children, ...props }: ComboboxRootProps) {
  const reactId = useId();
  const [machineProps] = splitProps(props, COMBOBOX_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const field = useFieldControl();
  const bound = bindComboboxFieldControl(field, machineProps);
  const service = useMachine(createComboboxMachine, {
    ...bound.props,
    dir,
    id: bound.props.id ?? reactId,
  });

  // The field's attributes reach the input through a context of their own, rebuilt only when
  // one of them changes, so providing it re-renders nothing else.
  const { ref, "aria-describedby": describedBy } = bound.attrs;
  const fieldAttrs = useMemo<FieldControlLinkAttrs>(
    () => (ref || describedBy ? { ref, "aria-describedby": describedBy } : NO_FIELD_ATTRS),
    [ref, describedBy],
  );

  return (
    <ComboboxServiceContext value={service}>
      <ComboboxFieldAttrsContext value={fieldAttrs}>{children}</ComboboxFieldAttrsContext>
    </ComboboxServiceContext>
  );
}

/** Props of {@link ComboboxControl}: the native `<div>` attributes and `render`. */
export type ComboboxControlProps = WithRender<ComponentProps<"div">>;

/**
 * Renders the `<div>` that wraps the input and its buttons. The list is anchored to it, so the
 * list is as wide as the whole control. A press on it that is not on the input keeps focus in
 * the input. It carries `data-focus` while the input has focus, which the recipe draws as the
 * focus ring of the whole control.
 */
export function ComboboxControl({ render, ...props }: ComboboxControlProps) {
  const api = useControlApi(useComboboxService());
  const controlProps = useMergedProps(api.getControlProps(), props);
  return <Primitive.div render={render} {...controlProps} />;
}

/**
 * Props of a hidden input, passed through {@link ComboboxInputProps.hiddenInputProps}. Its
 * `type` and value belong to the combobox.
 */
export type ComboboxHiddenInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue"
>;

/**
 * Props of {@link ComboboxInput}: the native `<input>` attributes, `render`, and
 * `hiddenInputProps`. `disabled`, `readOnly`, `required`, `name`, `form`, `type`, and `value`
 * are props of the root, or the combobox's own state: the combobox disables the input and
 * submits through the hidden inputs.
 */
export type ComboboxInputProps = WithRender<
  Omit<
    ComponentProps<"input">,
    "type" | "value" | "defaultValue" | "disabled" | "readOnly" | "required" | "name" | "form"
  >
> & {
  /**
   * Props for the hidden native input rendered after the visible one, such as the `ref` and
   * `onChange` of a form library's `register()`. User choices reach its `onChange`. With
   * `multiple` it is the input that validates and reports; one more input per selected value
   * carries the name.
   */
  hiddenInputProps?: ComboboxHiddenInputProps;
};

/**
 * Renders the `<input role="combobox">` the user types in and, right after it, the visually
 * hidden inputs that submit, reset, and validate with the form: the main one, and with
 * `multiple` one per selected value. The input carries the combobox's `id`, so a `<label for>`
 * reaches it. Focus stays in it the whole time: the arrow keys move a highlight conveyed with
 * `aria-activedescendant`, and typing opens the list and reports the text.
 *
 * It re-renders with the text, the highlighted option, and the selected values, which it shows,
 * and not with the position of the list.
 */
export function ComboboxInput({ render, hiddenInputProps, ...props }: ComboboxInputProps) {
  const service = useComboboxService();
  const api = useInputApi(service);
  const fieldAttrs = useContext(ComboboxFieldAttrsContext);
  const inputProps = useMergedProps(api.getInputProps(), props, fieldAttrs);
  const mainInputProps = useMergedProps(api.getHiddenInputProps(), hiddenInputProps);

  // The owning form is looked up once per run, so a new `form` id restarts the effect.
  useLayoutEffect(() => trackComboboxInput(service), [service, mainInputProps.form]);

  return (
    <>
      <Primitive.input render={render} {...inputProps} />
      {/* After the input and outside any button, without an id, so a <label for> reaches the
          visible input and not these. */}
      <input {...mainInputProps} />
      {api.hiddenInputValues.map((value) => (
        <input key={value} {...api.getHiddenInputProps({ value })} />
      ))}
    </>
  );
}

/**
 * Props of {@link ComboboxTrigger}: the native `<button>` attributes and `render`. `disabled` is
 * a prop of the root. Give it an accessible name with `aria-label`.
 */
export type ComboboxTriggerProps = WithRender<
  Omit<ComponentProps<"button">, "type" | "disabled" | "name" | "form" | "value">
>;

/**
 * Renders the `<button>` that toggles the list, usually a chevron. It is out of the tab order
 * and never takes focus: pressing it keeps focus in the input, which already offers the same
 * through the keyboard. It needs an accessible name, so pass an `aria-label`. Leave it empty for
 * the Tailwind recipe to draw a chevron.
 */
export function ComboboxTrigger({ render, ...props }: ComboboxTriggerProps) {
  const api = useComboboxApi(useComboboxService());
  const triggerProps = useMergedProps(api.getTriggerProps(), props);
  return <Primitive.button render={render} {...triggerProps} />;
}

/**
 * Props of {@link ComboboxClear}: the native `<button>` attributes, `render`, and `forceMount`.
 */
export type ComboboxClearProps = WithRender<
  Omit<ComponentProps<"button">, "type" | "disabled" | "name" | "form" | "value">
> & {
  /**
   * Keeps the button mounted, `hidden`, while there is nothing to clear.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `<button>` that clears the selection and the text and keeps focus in the input.
 * It is rendered only while there is something to clear (text or a selection), and stays
 * mounted while it leaves until its exit animation finishes. It is out of the tab order, so it
 * needs an accessible name: pass an `aria-label`. Leave it empty for the Tailwind recipe to
 * draw a cross.
 */
export function ComboboxClear({ render, forceMount, ...props }: ComboboxClearProps) {
  const api = useClearApi(useComboboxService());
  const presence = usePresence(api.clearable, { forceMount });
  const clearProps = useMergedProps(api.getClearProps({ forceMount }), props, {
    ref: presence.ref,
  });

  if (!presence.mounted) return null;
  return <Primitive.button render={render} {...clearProps} />;
}

/** Props of {@link ComboboxPortal}: what to render and where. */
export type ComboboxPortalProps = PortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the list escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export function ComboboxPortal(props: ComboboxPortalProps) {
  return <Portal {...props} />;
}

/** Props of {@link ComboboxPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ComboboxPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the positioner mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the list next to the control and sets
 * `--kimak-anchor-width`, `--kimak-available-height`, and the other positioner variables. While
 * open it runs the combobox effects (positioning against the control, dismissal, reading the
 * items for the empty message and the highlight, and scrolling the highlight into view); it
 * stays mounted while closing until the exit animations of its subtree finish.
 */
export function ComboboxPositioner({ render, forceMount, ...props }: ComboboxPositionerProps) {
  const service = useComboboxService();
  const api = usePlacementApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getPositionerProps(), props, { ref: presence.ref });

  // Effects run while open only. During the exit animation the list is already closed.
  useTrackWhile(api.open, service, trackCombobox);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link ComboboxContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type ComboboxContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the popup surface that holds the list and the empty message. A press anywhere on it
 * keeps focus in the input. It stays mounted while closing until its exit animation finishes.
 */
export function ComboboxContent({ render, forceMount, ...props }: ComboboxContentProps) {
  const api = usePlacementApi(useComboboxService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}
