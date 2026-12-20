import {
  bindFieldControl,
  type FieldControlBinding,
  type FieldControlLinkAttrs,
  type FieldControlMachineProps,
} from "../field/field.control.js";
import type { SelectPart } from "@kimak/spec";

/** The machine props `bindSelectFieldControl` reads and may change. */
export type SelectFieldProps = FieldControlMachineProps<SelectPart> & {
  /** The id of the field's label while it is rendered. See `SelectProps.labelledBy`. */
  labelledBy?: string | undefined;
};

/** The result of {@link bindSelectFieldControl}. */
export interface BoundSelectFieldControl<TProps> {
  /** The select's machine props with the field's id, flags, and `labelledBy` applied. */
  props: TProps & SelectFieldProps;
  /**
   * Host attributes for the trigger: the field's control `ref`, `aria-describedby`, and
   * `aria-labelledby`. Merge them under the consumer's props and compose the `ref` with the
   * trigger's own.
   */
  attrs: FieldControlLinkAttrs;
}

// A fresh `ids` object on every call would look like a prop change on every render (machine props
// are compared one level deep), so the merged `ids` is reused per consumer `ids` object and id.
const NO_IDS = {};
const idsCache = new WeakMap<object, Map<string, Partial<Record<SelectPart, string>>>>();

function withTriggerId(
  ids: Partial<Record<SelectPart, string>> | undefined,
  id: string,
): Partial<Record<SelectPart, string>> {
  const key = ids ?? NO_IDS;
  let byId = idsCache.get(key);
  if (!byId) {
    byId = new Map();
    idsCache.set(key, byId);
  }
  let merged = byId.get(id);
  if (!merged) {
    merged = { ...ids, trigger: id };
    byId.set(id, merged);
  }
  return merged;
}

/**
 * Joins a select to the field around it. It is `bindFieldControl` for a select, with two
 * differences the select needs:
 *
 * - The component `id` is the id of the trigger, so an `id` the consumer set counts as the
 *   trigger's own id (`bindFieldControl` only knows that for a `root` part). The field's label
 *   then points at it; with neither `id` nor `ids.trigger`, the trigger takes the field's
 *   control id.
 * - The returned props carry `labelledBy`, the id of the field's label while it is rendered,
 *   which names the listbox; and `attrs["aria-labelledby"]` carries the same id for the
 *   trigger, so a combobox is named by the field's label as well as pointed at by its `for`.
 *
 * `disabled`, `invalid`, `required`, and `readOnly` are inherited from the field; each one the
 * select sets itself wins. Call it with the consumer's machine props before the adapter defaults
 * `id` to a generated one. Outside a field, `props` is returned unchanged and `attrs` is empty.
 *
 * @example
 * ```tsx
 * const field = useFieldControl();
 * const bound = bindSelectFieldControl(field, machineProps);
 * const service = useMachine(createSelectMachine, { ...bound.props, id: bound.props.id ?? reactId });
 * const triggerProps = useMergedProps(api.getTriggerProps(), hostProps, bound.attrs);
 * ```
 */
export function bindSelectFieldControl<TProps extends SelectFieldProps>(
  field: FieldControlBinding | null,
  props: TProps,
): BoundSelectFieldControl<TProps> {
  if (!field) return bindFieldControl(field, props, { part: "trigger" });
  const ownsId = props.id !== undefined && props.ids?.trigger === undefined;
  const bound = bindFieldControl(
    field,
    ownsId ? { ...props, ids: withTriggerId(props.ids, props.id as string) } : props,
    { part: "trigger", labelable: false },
  );
  return {
    props: { ...bound.props, labelledBy: field.labelId },
    attrs: bound.attrs,
  };
}
