import { fieldAnatomy, type FieldPart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import {
  createFieldControlSelector,
  getFieldControlAttrs,
  getFieldIds,
  getFieldStateAttrs,
  type FieldControlBinding,
  type FieldControlOverrides,
} from "./field.control.js";
import type { FieldService } from "./field.machine.js";

/** The api of a field: its state, the control binding, and the props of each part. */
export interface FieldApi<T extends PropTypes = DictPropTypes> {
  /** The field is disabled. */
  disabled: boolean;
  /** The field is invalid. */
  invalid: boolean;
  /** The field is required. */
  required: boolean;
  /** The field is read-only. */
  readOnly: boolean;
  /**
   * The id of every part. `ids.control` is the id the label points at: the control's own id
   * once its element has mounted with one, otherwise the generated id.
   */
  ids: Record<FieldPart, string>;
  /** What a control needs to join the field. See `bindFieldControl`. */
  control: FieldControlBinding;
  /** Props of the wrapper `<div>`. */
  getRootProps: () => T["element"];
  /** Props of the `<label>`, pointing at the control's id. */
  getLabelProps: () => T["label"];
  /**
   * Props of the native control element. Flags in `own` (the control's own `disabled`,
   * `required`, `readOnly`) win over the field's.
   */
  getControlProps: (own?: FieldControlOverrides) => T["input"];
  /** Props of the description `<p>`. */
  getDescriptionProps: () => T["element"];
  /** Props of the error `<div>`. Render it while `invalid`, or always with `forceMount`. */
  getErrorProps: () => T["element"];
  /**
   * Props of the content `<div>`, the optional column that groups the label, the description,
   * and the error beside the control.
   */
  getContentProps: () => T["element"];
}

/**
 * Connects a field service to framework props. The label points at the control, the control is
 * described by the parts that are rendered, and every part carries the field state as data
 * attributes.
 *
 * @example
 * ```ts
 * const api = connectField(service, normalizeProps);
 * api.getControlProps(); // { id, "aria-describedby", "aria-invalid", disabled, … }
 * ```
 */
export function connectField<T extends PropTypes>(
  service: FieldService,
  normalize: NormalizeProps<T>,
): FieldApi<T> {
  const snapshot = service.getSnapshot();
  const { props } = snapshot;
  const control = createFieldControlSelector(service)(snapshot);
  const ids = { ...getFieldIds(props), control: control.id };
  const stateAttrs = getFieldStateAttrs(control);

  return {
    disabled: control.disabled,
    invalid: control.invalid,
    required: control.required,
    readOnly: control.readOnly,
    ids,
    control,
    getRootProps: () =>
      normalize.element({
        ...fieldAnatomy.root.attrs(),
        ...stateAttrs,
        id: ids.root,
        dir: props.dir ?? "ltr",
      }),
    getLabelProps: () =>
      normalize.label({
        ...fieldAnatomy.label.attrs(),
        ...stateAttrs,
        id: ids.label,
        htmlFor: ids.control,
        // Optional part: a control that is not labelable references it only while it exists.
        ref: service.ref("label", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "label", rendered });
        }),
      }),
    getControlProps: (own) =>
      normalize.input({
        ...fieldAnatomy.control.attrs(),
        ...getFieldControlAttrs(control, own),
      }),
    getDescriptionProps: () =>
      normalize.element({
        ...fieldAnatomy.description.attrs(),
        ...stateAttrs,
        id: ids.description,
        ref: service.ref("description", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "description", rendered });
        }),
      }),
    getErrorProps: () =>
      normalize.element({
        ...fieldAnatomy.error.attrs(),
        ...stateAttrs,
        id: ids.error,
        // An inserted alert is announced; a freshly inserted aria-live region often is not, and
        // the error mounts at the moment the field turns invalid.
        role: "alert",
        ref: service.ref("error", (rendered) => {
          service.send({ type: "PART_RENDERED", part: "error", rendered });
        }),
      }),
    getContentProps: () =>
      normalize.element({
        ...fieldAnatomy.content.attrs(),
        ...stateAttrs,
        id: ids.content,
      }),
  };
}
