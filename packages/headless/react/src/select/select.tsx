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
  bindSelectFieldControl,
  createSelectMachine,
  machinePropKeys,
  splitProps,
  trackSelect,
  trackSelectInput,
  type FieldControlLinkAttrs,
  type SelectItemData,
  type SelectProps as CoreSelectProps,
} from "@kimak/core";
import { selectAnatomy, selectSpec, type SelectValueProps as SpecValueProps } from "@kimak/spec";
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
  NO_FIELD_ATTRS,
  SelectFieldAttrsContext,
  SelectServiceContext,
  useSelectService,
} from "./context.js";
import { useSelectApi, useValueApi } from "./use-select-api.js";

const SELECT_MACHINE_KEYS = machinePropKeys(selectSpec);

/**
 * Props of {@link SelectRoot}: the select machine props (`value`, `defaultValue`,
 * `onValueChange`, `open`, `onOpenChange`, `items`, `name`, `form`, `required`, `disabled`, …) and
 * the parts.
 */
export interface SelectRootProps extends Omit<CoreSelectProps, "labelledBy" | "items"> {
  /**
   * The options with their labels, in the order of the list. With it the trigger shows the
   * right label before the list was ever rendered (server rendering, a default value), and
   * typeahead on the closed trigger can find an option.
   *
   * Keep the array stable (a module constant, or memoized): a new array on every render counts
   * as a change of the select's props, so the parts that read it render again each time.
   */
  items?: ReadonlyArray<SelectItemData>;
  /** The select parts. */
  children?: ReactNode;
}

/**
 * Runs the select machine and provides it to the parts. Renders no DOM and does not re-render
 * when the list opens or closes, the highlight moves, or a value is chosen; the parts do.
 *
 * Inside a `FieldRoot` the select is the field's control: the field's label points at the
 * trigger and names it and the list, the field's description and error describe it, and it
 * inherits `disabled`, `invalid`, `required`, and `readOnly` unless it sets them itself.
 */
export function SelectRoot({ children, ...props }: SelectRootProps) {
  const reactId = useId();
  const [machineProps] = splitProps(props, SELECT_MACHINE_KEYS);
  const dir = useDirection(machineProps.dir);
  const field = useFieldControl();
  const bound = bindSelectFieldControl(field, machineProps);
  const service = useMachine(createSelectMachine, {
    ...bound.props,
    dir,
    id: bound.props.id ?? reactId,
  });

  // The field's attributes reach the trigger through a context of their own, rebuilt only when
  // one of them changes, so providing it re-renders nothing else.
  const { ref, "aria-describedby": describedBy, "aria-labelledby": labelledBy } = bound.attrs;
  const fieldAttrs = useMemo<FieldControlLinkAttrs>(
    () =>
      ref || describedBy || labelledBy
        ? { ref, "aria-describedby": describedBy, "aria-labelledby": labelledBy }
        : NO_FIELD_ATTRS,
    [ref, describedBy, labelledBy],
  );

  return (
    <SelectServiceContext value={service}>
      <SelectFieldAttrsContext value={fieldAttrs}>{children}</SelectFieldAttrsContext>
    </SelectServiceContext>
  );
}

/**
 * Props of the hidden input, passed through {@link SelectTriggerProps.hiddenInputProps}. Its
 * `type` and value belong to the select.
 */
export type SelectHiddenInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue"
>;

/**
 * Props of {@link SelectTrigger}: the native `<button>` attributes, `render`, and
 * `hiddenInputProps`. `disabled`, `name`, `form`, and `value` are props of the root: the select
 * disables the trigger and submits through the hidden input.
 */
export type SelectTriggerProps = WithRender<
  Omit<ComponentProps<"button">, "type" | "disabled" | "name" | "form" | "value">
> & {
  /**
   * Props for the hidden native input the trigger renders after itself, such as the `ref` and
   * `onChange` of a form library's `register()`. User choices reach its `onChange`.
   */
  hiddenInputProps?: SelectHiddenInputProps;
};

/**
 * Renders the `<button role="combobox">` that opens the list and, right after it, the visually
 * hidden `<input>` that submits, resets, and validates with the form. The trigger carries the
 * select's `id`, so a `<label for>` reaches it. Enter, Space, and the arrow keys open the list
 * from the keyboard; a typed character selects the next option by label while the list is
 * closed and `items` is set.
 */
export function SelectTrigger({
  render,
  hiddenInputProps,
  children,
  ...props
}: SelectTriggerProps) {
  const service = useSelectService();
  const api = useSelectApi(service);
  const fieldAttrs = useContext(SelectFieldAttrsContext);
  const triggerProps = useMergedProps(api.getTriggerProps(), props, fieldAttrs);
  const inputProps = useMergedProps(api.getHiddenInputProps(), hiddenInputProps);

  // The owning form is looked up once per run, so a new `form` id restarts the effect.
  useLayoutEffect(() => trackSelectInput(service), [service, inputProps.form]);

  return (
    <>
      <Primitive.button render={render} {...triggerProps}>
        {children}
      </Primitive.button>
      {/* After the trigger and outside it: a button cannot contain an input. No id, so a
          <label for> reaches the trigger and not the input. */}
      <input {...inputProps} />
    </>
  );
}

/** Props of {@link SelectValue}: `placeholder`, the native `<span>` attributes, and `render`. */
export interface SelectValueProps extends ComponentProps<"span">, SpecValueProps, WithRender {}

/**
 * Renders the `<span>` inside the trigger that shows the label of the selected option, or
 * `placeholder` while nothing is selected. Its children replace both. The label comes from
 * `items`, else from the item text last seen in the list, else it is the value itself. It
 * re-renders when the label changes, and the trigger around it does not.
 */
export function SelectValue({ render, placeholder, children, ...props }: SelectValueProps) {
  const api = useValueApi(useSelectService());
  const valueProps = useMergedProps(api.getValueProps(), props);
  return (
    <Primitive.span render={render} {...valueProps}>
      {children ?? api.valueLabel ?? placeholder}
    </Primitive.span>
  );
}

/** Props of {@link SelectIcon}: the native `<span>` attributes and `render`. */
export type SelectIconProps = WithRender<ComponentProps<"span">>;

/**
 * Renders the decorative `<span aria-hidden>` slot inside the trigger for the chevron. Leave it
 * empty for the Tailwind recipe to draw a chevron, or put your own icon inside. It has no
 * behavior and needs no `SelectRoot`.
 */
export function SelectIcon({ render, ...props }: SelectIconProps) {
  const iconProps = useMergedProps({ ...selectAnatomy.icon.attrs(), "aria-hidden": true }, props);
  return <Primitive.span render={render} {...iconProps} />;
}

/** Props of {@link SelectPortal}: what to render and where. */
export type SelectPortalProps = PortalProps;

/**
 * Renders its children into `container` (`document.body` by default), so the list escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export function SelectPortal(props: SelectPortalProps) {
  return <Portal {...props} />;
}

/** Props of {@link SelectPositioner}: the native `<div>` attributes, `render`, and `forceMount`. */
export type SelectPositionerProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the positioner mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the fixed-position `<div>` that places the list next to the trigger and sets
 * `--kimak-anchor-width`, `--kimak-available-height`, and the other positioner variables. While
 * open it runs the select effects (positioning, dismissal, focus on the selected item, and for a
 * modal select the scroll lock and the inert page); it stays mounted while closing until the
 * exit animations of its subtree finish.
 */
export function SelectPositioner({ render, forceMount, ...props }: SelectPositionerProps) {
  const service = useSelectService();
  const api = useSelectApi(service);
  const presence = usePresence(api.open, { forceMount });
  const positionerProps = useMergedProps(api.getPositionerProps(), props, { ref: presence.ref });

  // Effects run while open only. During the exit animation the list is already closed, so the
  // page is usable again and focus has returned.
  useTrackWhile(api.open, service, trackSelect);

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...positionerProps} />;
}

/** Props of {@link SelectContent}: the native `<div>` attributes, `render`, and `forceMount`. */
export type SelectContentProps = WithRender<ComponentProps<"div">> & {
  /**
   * Keeps the content mounted while closed.
   *
   * @default false
   */
  forceMount?: boolean;
};

/**
 * Renders the `role="listbox"` panel, labelled by the field's label inside a field and by the
 * trigger otherwise. Its handlers move focus between the items with the arrow keys, Home, End,
 * and typeahead, select the focused item with Enter or Space, and close the list on Tab. It stays
 * mounted while closing until its exit animation finishes.
 */
export function SelectContent({ render, forceMount, ...props }: SelectContentProps) {
  const api = useSelectApi(useSelectService());
  const presence = usePresence(api.open, { forceMount });
  const contentProps = useMergedProps(api.getContentProps(), props, { ref: presence.ref });

  if (!presence.mounted) return null;
  return <Primitive.div render={render} {...contentProps} />;
}
