import type { ComboboxPart } from "@kimak/spec";
import {
  bindFieldControl,
  type FieldControlBinding,
  type FieldControlLinkAttrs,
  type FieldControlMachineProps,
} from "../field/field.control.js";

/** The machine props `bindComboboxFieldControl` reads and may change. */
export type ComboboxFieldProps = FieldControlMachineProps<ComboboxPart> & {
  /** The id of the field's label while it is rendered. See `ComboboxProps.labelledBy`. */
  labelledBy?: string | undefined;
};

/** The result of {@link bindComboboxFieldControl}. */
export interface BoundComboboxFieldControl<TProps> {
  /** The combobox's machine props with the field's id, flags, and `labelledBy` applied. */
  props: TProps & ComboboxFieldProps;
  /**
   * Host attributes for the input: the field's control `ref` and `aria-describedby`. Merge them
   * under the consumer's props and compose the `ref` with the input's own.
   */
  attrs: FieldControlLinkAttrs;
}

// A fresh `ids` object on every call would look like a prop change on every render (machine props
// are compared one level deep), so the merged `ids` is reused per consumer `ids` object and id.
const NO_IDS = {};
const idsCache = new WeakMap<object, Map<string, Partial<Record<ComboboxPart, string>>>>();

function withInputId(
  ids: Partial<Record<ComboboxPart, string>> | undefined,
  id: string,
): Partial<Record<ComboboxPart, string>> {
  const key = ids ?? NO_IDS;
  let byId = idsCache.get(key);
  if (!byId) {
    byId = new Map();
    idsCache.set(key, byId);
  }
  let merged = byId.get(id);
  if (!merged) {
    merged = { ...ids, input: id };
    byId.set(id, merged);
  }
  return merged;
}

/**
 * Joins a combobox to the field around it. It is `bindFieldControl` for a combobox, with two
 * differences the combobox needs:
 *
 * - The component `id` is the id of the input, so an `id` the consumer set counts as the input's
 *   own id (`bindFieldControl` only knows that for a `root` part). The field's label then points
 *   at it; with neither `id` nor `ids.input`, the input takes the field's control id.
 * - The returned props carry `labelledBy`, the id of the field's label while it is rendered,
 *   which names the list. The input needs no `aria-labelledby`: it is a native input, so the
 *   label's `for` names it.
 *
 * `disabled`, `invalid`, `required`, and `readOnly` are inherited from the field; each one the
 * combobox sets itself wins. Call it with the consumer's machine props before the adapter
 * defaults `id` to a generated one. Outside a field, `props` is returned unchanged and `attrs`
 * is empty.
 *
 * @example
 * ```tsx
 * const field = useFieldControl();
 * const bound = bindComboboxFieldControl(field, machineProps);
 * const service = useMachine(createComboboxMachine, { ...bound.props, id: bound.props.id ?? reactId });
 * const inputProps = useMergedProps(api.getInputProps(), hostProps, bound.attrs);
 * ```
 */
export function bindComboboxFieldControl<TProps extends ComboboxFieldProps>(
  field: FieldControlBinding | null,
  props: TProps,
): BoundComboboxFieldControl<TProps> {
  if (!field) return bindFieldControl(field, props, { part: "input" });
  const ownsId = props.id !== undefined && props.ids?.input === undefined;
  const bound = bindFieldControl(
    field,
    ownsId ? { ...props, ids: withInputId(props.ids, props.id as string) } : props,
    { part: "input" },
  );
  return {
    props: { ...bound.props, labelledBy: field.labelId },
    attrs: bound.attrs,
  };
}
