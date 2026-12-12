import { switchAnatomy, type SwitchPart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getFieldStateAttrs } from "../field/field.control.js";
import { getHiddenCheckableInputProps } from "../platform/form.js";
import { createIds } from "../platform/ids.js";
import { getSwitchDataState, isSwitchChecked, type SwitchService } from "./switch.machine.js";
import { switchDefaults } from "./switch.types.js";

/** The api of a switch: its state, the setters, and the props of each part. */
export interface SwitchApi<T extends PropTypes = DictPropTypes> {
  /** The switch is on. */
  checked: boolean;
  /** The switch is disabled. */
  disabled: boolean;
  /** The switch is read-only. */
  readOnly: boolean;
  /** The switch is required. */
  required: boolean;
  /** The switch is invalid. */
  invalid: boolean;
  /**
   * Requests an on state, as a controlled parent would. Works while disabled or read-only, and
   * is not reported to the form as a user change.
   */
  setChecked: (checked: boolean) => void;
  /** Toggles as a user click would. Ignored while disabled or read-only. */
  toggle: () => void;
  /** Props of the `<button role="switch">`. */
  getRootProps: () => T["button"];
  /** Props of the thumb `<span>` inside the root. Render it in every state. */
  getThumbProps: () => T["element"];
  /** Props of the visually hidden `<input type="checkbox">`. Render it after the root. */
  getHiddenInputProps: () => T["input"];
}

/** The id of every switch part, generated from `props.id` and merged with `props.ids`. */
export function getSwitchIds(props: {
  id?: string;
  ids?: Partial<Record<SwitchPart, string>>;
}): Record<SwitchPart, string> {
  return { ...createIds(props.id ?? "switch", switchAnatomy.parts), ...props.ids };
}

/**
 * Connects a switch service to framework props. The root is a `role="switch"` button that
 * toggles on click, Space, and Enter; the thumb shows the state; the hidden input carries the
 * form value.
 *
 * @example
 * ```ts
 * const api = connectSwitch(service, normalizeProps);
 * api.getRootProps(); // { role: "switch", "aria-checked": false, onClick, … }
 * ```
 */
export function connectSwitch<T extends PropTypes>(
  service: SwitchService,
  normalize: NormalizeProps<T>,
): SwitchApi<T> {
  const { context, props } = service.getSnapshot();
  const checked = isSwitchChecked(context, props);
  const ids = getSwitchIds(props);
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = Boolean(props.required);
  const invalid = Boolean(props.invalid);
  const stateAttrs = {
    "data-state": getSwitchDataState(checked),
    ...getFieldStateAttrs({ invalid, disabled, required, readOnly }),
  };

  return {
    checked,
    disabled,
    readOnly,
    required,
    invalid,
    setChecked: (next) => {
      service.send({ type: "SET_CHECKED", checked: next });
    },
    toggle: () => {
      service.send({ type: "TOGGLE" });
    },
    getRootProps: () =>
      normalize.button({
        ...switchAnatomy.root.attrs(),
        ...stateAttrs,
        id: ids.root,
        // Always written: the recipe mirrors the thumb's travel from it in right-to-left text.
        dir: props.dir ?? "ltr",
        type: "button",
        role: "switch",
        disabled: disabled || undefined,
        "aria-checked": checked,
        "aria-required": required || undefined,
        "aria-readonly": readOnly || undefined,
        "aria-invalid": invalid || undefined,
        ref: service.ref("root"),
        // No key handler: the native button turns Space and Enter into this click, and both
        // toggle a switch (WAI-ARIA switch pattern, Radix, Base UI).
        onClick: () => {
          service.send({ type: "TOGGLE" });
        },
      }),
    getThumbProps: () =>
      normalize.element({
        ...switchAnatomy.thumb.attrs(),
        ...stateAttrs,
        id: ids.thumb,
        // The state is announced from the root's aria-checked; an icon or text in the thumb
        // would otherwise leak into the root's accessible name.
        "aria-hidden": true,
      }),
    getHiddenInputProps: () =>
      normalize.input({
        ...switchAnatomy.hiddenInput.attrs(),
        ...getHiddenCheckableInputProps({
          name: props.name,
          value: props.value ?? switchDefaults.value,
          form: props.form,
          required,
          disabled,
          initialChecked: context.initialChecked,
          ref: service.ref("hiddenInput"),
        }),
      }),
  };
}
