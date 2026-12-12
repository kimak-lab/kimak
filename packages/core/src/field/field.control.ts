import { fieldAnatomy, type FieldPart } from "@kimak/spec";
import { createIds } from "../platform/ids.js";
import { dataIf } from "../types.js";
import type { FieldService } from "./field.machine.js";
import type { FieldContext, FieldProps } from "./field.types.js";

/** The four state flags a field passes down to its control. */
export interface FieldControlFlags {
  /** The control is disabled. */
  disabled: boolean;
  /** The field is invalid. */
  invalid: boolean;
  /** The control is required. */
  required: boolean;
  /** The control is read-only. */
  readOnly: boolean;
}

/**
 * Everything a form control needs to join the field it is rendered in, as one plain value.
 *
 * Adapters expose it to controls (React `useFieldControl()`), and it only changes when one of
 * its values does, so a control can re-render on it alone. Pass it to {@link bindFieldControl}
 * (controls with a machine) or {@link getFieldControlAttrs} (native elements).
 */
export interface FieldControlBinding extends FieldControlFlags {
  /**
   * The id the field's label points at (`for`): the id the mounted control element carries when
   * it was given its own, otherwise the field's control id. A control without an id of its own
   * must carry it on its labelled element.
   */
  id: string;
  /**
   * The field's callback ref for the control's labelled element. Stable for the life of the
   * field. It reads the element's `id` when the element attaches and whenever the id changes, so
   * the label follows an id the consumer gave the control. {@link getFieldControlAttrs} and
   * {@link bindFieldControl} pass it on; merge it onto the element with the other attributes.
   */
  ref: (node: HTMLElement | null) => void;
  /**
   * The id of the field's label while it is rendered. Controls whose element is not labelable
   * by `<label for>` (a `div` with `role="radiogroup"` or `role="slider"`) reference it with
   * `aria-labelledby`.
   */
  labelId: string | undefined;
  /**
   * The value of the control's `aria-describedby`: the description id while it is rendered,
   * then the error id while it is rendered and the field is invalid. `undefined` when neither.
   */
  describedBy: string | undefined;
}

/** The id of every field part, generated from `props.id` and merged with `props.ids`. */
export function getFieldIds(props: Pick<FieldProps, "id" | "ids">): Record<FieldPart, string> {
  return { ...createIds(props.id ?? "field", fieldAnatomy.parts), ...props.ids };
}

/** The id the field's label points at: the control's own id once recorded, else the generated one. */
function getControlId(context: FieldContext, props: FieldProps): string {
  return context.controlId ?? getFieldIds(props).control;
}

const controlRefs = new WeakMap<FieldService, (node: HTMLElement | null) => void>();

/**
 * Builds the control ref of one field. It reports the id of the attached element (`CONTROL_ID`)
 * on attach and on every change of its `id` attribute; the reducer records it only when it
 * differs from the generated id, so the common case never notifies.
 */
function createControlRef(service: FieldService): (node: HTMLElement | null) => void {
  const storeRef = service.ref("control");
  let node: HTMLElement | null = null;
  let observer: MutationObserver | undefined;

  const report = () => {
    service.send({ type: "CONTROL_ID", id: node?.id || undefined });
  };

  return (next) => {
    storeRef(next);
    if (next) {
      if (next !== node) {
        observer?.disconnect();
        node = next;
        // A consumer may change the id of a mounted control; no ref callback runs for that.
        const Observer = next.ownerDocument.defaultView?.MutationObserver;
        observer = Observer ? new Observer(report) : undefined;
        observer?.observe(next, { attributes: true, attributeFilter: ["id"] });
      }
      report();
      return;
    }
    // A detach can be followed by an attach in the same update (a composed ref with a new
    // identity, a control swapped for another, Strict Mode), in either order depending on the
    // framework. Wait a microtask and forget the node only if it really left the document.
    queueMicrotask(() => {
      if (!node || node.isConnected) return;
      observer?.disconnect();
      observer = undefined;
      node = null;
      report();
    });
  };
}

/**
 * Returns the field's callback ref for its control's labelled element. Created once per
 * service, so frameworks that compare ref identity attach it once.
 */
function getControlRef(service: FieldService): (node: HTMLElement | null) => void {
  let ref = controlRefs.get(service);
  if (!ref) {
    ref = createControlRef(service);
    controlRefs.set(service, ref);
  }
  return ref;
}

const selectors = new WeakMap<
  FieldService,
  (snapshot: { context: FieldContext; props: FieldProps }) => FieldControlBinding
>();

/**
 * Returns the reader of the {@link FieldControlBinding} for one field service. It is pure over
 * the snapshot it is given, and the same function for the same service, so adapters can pass it
 * to their selector hook and re-render a control only when the binding changes.
 *
 * @example
 * ```ts
 * const selectBinding = createFieldControlSelector(service);
 * const binding = selectBinding(service.getSnapshot());
 * ```
 */
export function createFieldControlSelector(
  service: FieldService,
): (snapshot: { context: FieldContext; props: FieldProps }) => FieldControlBinding {
  let selector = selectors.get(service);
  if (!selector) {
    const ref = getControlRef(service);
    selector = (snapshot) => selectFieldControl(snapshot, ref);
    selectors.set(service, selector);
  }
  return selector;
}

function selectFieldControl(
  snapshot: { context: FieldContext; props: FieldProps },
  ref: (node: HTMLElement | null) => void,
): FieldControlBinding {
  const { context, props } = snapshot;
  const ids = getFieldIds(props);
  const invalid = Boolean(props.invalid);
  const describedBy = [
    context.rendered.description ? ids.description : undefined,
    invalid && context.rendered.error ? ids.error : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    id: getControlId(context, props),
    ref,
    labelId: context.rendered.label ? ids.label : undefined,
    describedBy: describedBy || undefined,
    disabled: Boolean(props.disabled),
    invalid,
    required: Boolean(props.required),
    readOnly: Boolean(props.readOnly),
  };
}

/** Flags a control sets on itself. An omitted (`undefined`) flag inherits the field's. */
export type FieldControlOverrides = { [K in keyof FieldControlFlags]?: boolean | undefined };

/**
 * Resolves the state flags of a control inside a field: each flag the control sets itself wins,
 * and each one it omits is inherited from the field.
 *
 * @example
 * ```ts
 * resolveFieldControlFlags(field, { disabled: false }); // enabled even in a disabled field
 * ```
 */
export function resolveFieldControlFlags(
  field: FieldControlFlags,
  own: FieldControlOverrides = {},
): FieldControlFlags {
  return {
    disabled: own.disabled ?? field.disabled,
    invalid: own.invalid ?? field.invalid,
    required: own.required ?? field.required,
    readOnly: own.readOnly ?? field.readOnly,
  };
}

/**
 * The attributes that make a native element (`<input>`, `<textarea>`, `<select>`) the field's
 * control. Emitted in the React-shaped dialect of `connect()` (`readOnly`), so adapters pass it
 * through their normalizer.
 */
export interface FieldControlAttrs {
  /** The id the field's label points at. An `id` merged over it wins, and the label follows. */
  id: string;
  /** The field's control ref, which lets the label follow the element's id. */
  ref: (node: HTMLElement | null) => void;
  /** The rendered description and, while invalid, the rendered error. */
  "aria-describedby": string | undefined;
  /** `true` while invalid. */
  "aria-invalid": true | undefined;
  /** Native `disabled`. */
  disabled: true | undefined;
  /** Native `required`. */
  required: true | undefined;
  /** Native `readonly`. */
  readOnly: true | undefined;
  /** Present while invalid. */
  "data-invalid": "" | undefined;
  /** Present while disabled. */
  "data-disabled": "" | undefined;
  /** Present while required. */
  "data-required": "" | undefined;
  /** Present while read-only. */
  "data-readonly": "" | undefined;
}

/**
 * The field state as boolean data attributes, the same on every field part and on every control
 * that joins the field.
 */
export function getFieldStateAttrs(flags: FieldControlFlags) {
  return {
    "data-invalid": dataIf(flags.invalid),
    "data-disabled": dataIf(flags.disabled),
    "data-required": dataIf(flags.required),
    "data-readonly": dataIf(flags.readOnly),
  };
}

/**
 * Returns the attributes that wire a native form element to the field: the control id, the
 * field's control `ref`, `aria-describedby`, `aria-invalid`, native `disabled` / `required` /
 * `readOnly`, and the field state data attributes. Flags in `own` win over the field's.
 *
 * Merge them under the consumer's props: an `id` the consumer sets wins, and the `ref` reports
 * it to the field, so the field's label points at it after the element mounts.
 *
 * The field's own control part, and look-only controls such as Input and Textarea, use it.
 *
 * @example
 * ```tsx
 * const field = useFieldControl();
 * const fieldAttrs = field ? getFieldControlAttrs(field, { disabled }) : undefined;
 * return <input {...mergeProps(inputAttrs(), fieldAttrs, props)} />;
 * ```
 */
export function getFieldControlAttrs(
  field: FieldControlBinding,
  own?: FieldControlOverrides,
): FieldControlAttrs {
  const flags = resolveFieldControlFlags(field, own);
  return {
    id: field.id,
    ref: field.ref,
    "aria-describedby": field.describedBy,
    "aria-invalid": flags.invalid || undefined,
    disabled: flags.disabled || undefined,
    required: flags.required || undefined,
    readOnly: flags.readOnly || undefined,
    ...getFieldStateAttrs(flags),
  };
}

/** The machine props a control must accept to join a field. Every key is optional. */
export interface FieldControlMachineProps<TPart extends string = string> {
  /**
   * The control's id, from which its part ids are generated. Left as it is. When the bound part
   * is `root`, it is that part's id, so it wins over the field's control id.
   */
  id?: string;
  /**
   * The control's part id overrides. Without an id of its own, the labelled part takes the
   * field's control id here.
   */
  ids?: Partial<Record<TPart, string>>;
  /** The control's own `disabled`. Wins over the field's. */
  disabled?: boolean;
  /** The control's own `invalid`. Wins over the field's. */
  invalid?: boolean;
  /** The control's own `required`. Wins over the field's. */
  required?: boolean;
  /** The control's own `readOnly`. Wins over the field's. */
  readOnly?: boolean;
}

/** Options of {@link bindFieldControl}. */
export interface BindFieldControlOptions<TPart extends string = string> {
  /**
   * The control part the field's label points at: the element that takes focus and carries the
   * value, such as a checkbox `root`, a select `trigger`, or a combobox `input`. It receives the
   * field's control id and the host attributes.
   */
  part: TPart;
  /**
   * Whether that part's element is labelable by `<label for>` (`button`, `input`, `select`,
   * `textarea`, `meter`, `output`, `progress`). When it is not (a `div` with an ARIA role), the
   * host attributes add `aria-labelledby` pointing at the field's label.
   *
   * @default true
   */
  labelable?: boolean;
}

/** The id references and the ref a field adds to a control's labelled element. */
export interface FieldControlLinkAttrs {
  /** The field's control ref, which lets the label follow the element's id. */
  ref?: ((node: HTMLElement | null) => void) | undefined;
  /** The rendered description and, while invalid, the rendered error. */
  "aria-describedby"?: string | undefined;
  /** The rendered label, only for a part that is not labelable. */
  "aria-labelledby"?: string | undefined;
}

/** The result of {@link bindFieldControl}. */
export interface BoundFieldControl<TProps> {
  /** The control's machine props with the field's id and flags applied. */
  props: TProps;
  /**
   * Host attributes for the element of `options.part`: the field's control `ref` and the id
   * references. Merge them under the consumer's props, so an explicit `aria-describedby` on the
   * control wins, and compose the `ref` with the part's own.
   */
  attrs: FieldControlLinkAttrs;
}

const NO_ATTRS: FieldControlLinkAttrs = Object.freeze({});
const NO_IDS = {};

// Machine adapters compare props one level deep (`shallowEqual`). A fresh `ids` object on every
// call would look like a prop change on every render and notify, re-render, and loop, so the
// merged `ids` is reused per binding, per consumer `ids` object, and per part.
const idsCache = new WeakMap<FieldControlBinding, WeakMap<object, Map<string, object>>>();

function bindIds(
  field: FieldControlBinding,
  ids: Partial<Record<string, string>> | undefined,
  part: string,
): Partial<Record<string, string>> {
  let byIds = idsCache.get(field);
  if (!byIds) {
    byIds = new WeakMap();
    idsCache.set(field, byIds);
  }
  const key = ids ?? NO_IDS;
  let byPart = byIds.get(key);
  if (!byPart) {
    byPart = new Map();
    byIds.set(key, byPart);
  }
  let bound = byPart.get(part);
  if (!bound) {
    bound = { ...ids, [part]: field.id };
    byPart.set(part, bound);
  }
  return bound as Partial<Record<string, string>>;
}

/**
 * Joins a control that has its own machine (Checkbox, Switch, Select, …) to the field around
 * it. Pass the binding from the adapter (`null` outside a field), the control's machine props,
 * and the part the label points at.
 *
 * - The labelled part keeps an id of its own: an explicit `ids[part]`, or `id` when the part is
 *   `root` (the root's id is the `id` prop). Without one, `props.ids[part]` becomes the field's
 *   control id. Either way the field's label points at that part, because `attrs.ref` reports
 *   the id the element carries to the field.
 * - `disabled`, `invalid`, `required`, and `readOnly` are inherited from the field; each one the
 *   control sets itself wins. The control's own `connect()` renders them (`aria-invalid`,
 *   `data-invalid`, …), so the control must accept them as machine props.
 * - `attrs` holds what the control's machine cannot know: the field's control `ref`,
 *   `aria-describedby`, and `aria-labelledby` when the part is not labelable.
 *
 * Call it with the consumer's machine props, before the adapter defaults `id` to a generated
 * one: a generated `id` would count as the control's own. Outside a field, `props` is returned
 * unchanged and `attrs` is empty.
 *
 * @example
 * ```tsx
 * const field = useFieldControl();
 * const bound = bindFieldControl(field, machineProps, { part: "root" });
 * const service = useMachine(createCheckboxMachine, { ...bound.props, id: bound.props.id ?? reactId });
 * const rootProps = useMergedProps(api.getRootProps(), hostProps, bound.attrs);
 * ```
 */
export function bindFieldControl<TProps extends FieldControlMachineProps, TPart extends string>(
  field: FieldControlBinding | null,
  props: TProps,
  options: BindFieldControlOptions<TPart>,
): BoundFieldControl<TProps> {
  if (!field) return { props, attrs: NO_ATTRS };

  const { part, labelable = true } = options;
  const ids = props.ids as Partial<Record<string, string>> | undefined;
  const ownsId = ids?.[part] !== undefined || (part === "root" && props.id !== undefined);
  return {
    props: {
      ...props,
      ...resolveFieldControlFlags(field, props),
      ids: ownsId ? ids : bindIds(field, ids, part),
    },
    attrs: {
      ref: field.ref,
      "aria-describedby": field.describedBy,
      "aria-labelledby": labelable ? undefined : field.labelId,
    },
  };
}
