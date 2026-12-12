import { checkboxAnatomy, type CheckboxPart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { getFieldStateAttrs } from "../field/field.control.js";
import { getHiddenCheckableInputProps } from "../platform/form.js";
import { createIds } from "../platform/ids.js";
import {
  getCheckboxChecked,
  getCheckboxDataState,
  type CheckboxService,
} from "./checkbox.machine.js";
import { checkboxDefaults, type CheckboxCheckedState } from "./checkbox.types.js";

/** The api of a checkbox: its state, the setters, and the props of each part. */
export interface CheckboxApi<T extends PropTypes = DictPropTypes> {
  /** The checked state: `true`, `false`, or `"indeterminate"`. */
  checked: CheckboxCheckedState;
  /** The checkbox is disabled. */
  disabled: boolean;
  /** The checkbox is read-only. */
  readOnly: boolean;
  /** The checkbox is required. */
  required: boolean;
  /** The checkbox is invalid. */
  invalid: boolean;
  /**
   * Requests a checked state, as a controlled parent would. Works while disabled or read-only,
   * and is not reported to the form as a user change.
   */
  setChecked: (checked: CheckboxCheckedState) => void;
  /** Toggles as a user click would. Ignored while disabled or read-only. */
  toggle: () => void;
  /** Props of the `<button role="checkbox">`. */
  getRootProps: () => T["button"];
  /** Props of the indicator `<span>`. Render it while `checked` is not `false`. */
  getIndicatorProps: () => T["element"];
  /** Props of the visually hidden `<input type="checkbox">`. Render it after the root. */
  getHiddenInputProps: () => T["input"];
}

/** The id of every checkbox part, generated from `props.id` and merged with `props.ids`. */
export function getCheckboxIds(props: {
  id?: string;
  ids?: Partial<Record<CheckboxPart, string>>;
}): Record<CheckboxPart, string> {
  return { ...createIds(props.id ?? "checkbox", checkboxAnatomy.parts), ...props.ids };
}

/**
 * Connects a checkbox service to framework props. The root is a `role="checkbox"` button that
 * toggles on click and Space and ignores Enter; the hidden input carries the form value.
 *
 * @example
 * ```ts
 * const api = connectCheckbox(service, normalizeProps);
 * api.getRootProps(); // { role: "checkbox", "aria-checked": false, onClick, … }
 * ```
 */
export function connectCheckbox<T extends PropTypes>(
  service: CheckboxService,
  normalize: NormalizeProps<T>,
): CheckboxApi<T> {
  const { context, props } = service.getSnapshot();
  const checked = getCheckboxChecked(context, props);
  const state = getCheckboxDataState(checked);
  const ids = getCheckboxIds(props);
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = Boolean(props.required);
  const invalid = Boolean(props.invalid);
  const stateAttrs = {
    "data-state": state,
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
        ...checkboxAnatomy.root.attrs(),
        ...stateAttrs,
        id: ids.root,
        dir: props.dir ?? "ltr",
        type: "button",
        role: "checkbox",
        disabled: disabled || undefined,
        "aria-checked": checked === "indeterminate" ? "mixed" : checked,
        "aria-required": required || undefined,
        "aria-readonly": readOnly || undefined,
        "aria-invalid": invalid || undefined,
        ref: service.ref("root"),
        onClick: () => {
          service.send({ type: "TOGGLE" });
        },
        onKeyDown: (event: { key: string; preventDefault: () => void }) => {
          // A native button activates on Enter; a checkbox must not (WAI-ARIA checkbox pattern).
          if (event.key === "Enter") event.preventDefault();
        },
      }),
    getIndicatorProps: () =>
      normalize.element({
        ...checkboxAnatomy.indicator.attrs(),
        ...stateAttrs,
        id: ids.indicator,
        // The state is announced from the root's aria-checked; an icon or text in the mark
        // would otherwise leak into the root's accessible name.
        "aria-hidden": true,
      }),
    getHiddenInputProps: () =>
      normalize.input({
        ...checkboxAnatomy.hiddenInput.attrs(),
        ...getHiddenCheckableInputProps({
          name: props.name,
          value: props.value ?? checkboxDefaults.value,
          form: props.form,
          required,
          disabled,
          initialChecked: context.initialChecked === true,
          ref: service.ref("hiddenInput"),
        }),
      }),
  };
}
