import {
  connectToggleGroup,
  createToggleGroupMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  selectToggleGroupItemState,
  splitProps,
  type Direction,
  type ToggleGroupApi,
  type ToggleGroupItemProps as CoreToggleGroupItemProps,
  type ToggleGroupProps as CoreToggleGroupProps,
  type ToggleGroupService,
} from "@kimak/core";
import { toggleGroupSpec, type Orientation } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { asProp, createPartContext, optionalBoolean, type PartProps } from "../part.js";
import { tracked, useMachine } from "../use-machine.js";
import { useSelector } from "../use-selector.js";
import { SlotBoundary } from "../slot-boundary.js";

/**
 * Props of {@link ToggleGroupRoot}: the toggle group machine props (`multiple`, `value`,
 * `defaultValue`, `onValueChange`, `disabled`, `orientation`, `loop`, …) and the host tag. Other
 * attributes go to the `<div>`. Supports `v-model:value`.
 */
export interface ToggleGroupRootProps extends CoreToggleGroupProps, PartProps {}

/**
 * Props of {@link ToggleGroupItem}: `value`, `disabled`, and the host tag. Other attributes go to
 * the `<button>`.
 */
export interface ToggleGroupItemProps extends CoreToggleGroupItemProps {
  /**
   * Host tag. Adapter-local composition, not a portable contract. Any tag other than `button`
   * drops the native button attributes (`type`, `disabled`, …); it then has to provide keyboard
   * activation itself.
   *
   * @default "button"
   */
  as?: string;
}

interface ToggleGroupContext {
  /** The tracked service: reading its snapshot in render subscribes to every change. */
  service: ToggleGroupService;
  getApi: () => ToggleGroupApi<VuePropTypes>;
}

const TOGGLE_GROUP_MACHINE_KEYS = machinePropKeys(toggleGroupSpec);

const [provideToggleGroupContext, useToggleGroupContext] =
  createPartContext<ToggleGroupContext>("ToggleGroup");

/**
 * Reads the api of the nearest {@link ToggleGroupRoot} (`value`, `multiple`, `disabled`,
 * `orientation`, `setValue`, `toggle`, and the part prop getters). Returns a getter, so a read in
 * a render function or `computed` stays reactive; it re-runs on every change, focus moves
 * included. Items do not use it: they subscribe to their own slice.
 *
 * @example
 * ```ts
 * const getGroup = useToggleGroup();
 * return () => h("output", getGroup().value.join(", ") || "None");
 * ```
 */
export function useToggleGroup(): () => ToggleGroupApi<VuePropTypes> {
  return useToggleGroupContext().getApi;
}

/**
 * Renders the `role="group"` `<div>` and runs the toggle group machine. While focus is outside
 * the group it is the group's only tab stop and forwards focus to the first pressed item, or to
 * the first enabled item. Name it with `aria-label` or `aria-labelledby`. Supports
 * `v-model:value` next to `onValueChange`.
 */
export const ToggleGroupRoot = defineComponent({
  name: "KimakToggleGroupRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreToggleGroupProps["ids"]>,
    dir: String as PropType<Direction>,
    multiple: optionalBoolean,
    value: Array as PropType<string[]>,
    defaultValue: Array as PropType<string[]>,
    disabled: optionalBoolean,
    orientation: String as PropType<Orientation>,
    loop: optionalBoolean,
    onValueChange: Function as PropType<CoreToggleGroupProps["onValueChange"]>,
    getRootNode: Function as PropType<CoreToggleGroupProps["getRootNode"]>,
    as: asProp(),
  },
  emits: {
    "update:value": (_value: string[]) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createToggleGroupMachine, () => {
      const [machineProps] = splitProps(props, TOGGLE_GROUP_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        onValueChange: (value: string[]) => {
          emit("update:value", value);
          props.onValueChange?.(value);
        },
      };
    });

    const getApi = () => connectToggleGroup(tracked(service), normalizeProps);
    provideToggleGroupContext({ service, getApi });

    return (): VNode => {
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getRootProps(), attrs),
        // The root re-renders on every focus move (its tab stop follows focus). The boundary keeps
        // that from recreating the items, so each item re-renders from its own slice only.
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * Renders one `<button aria-pressed>` of the group. Click, Space, and Enter turn it on or off;
 * the arrow keys, Home, and End move focus to the other enabled items.
 *
 * It re-renders only when its own slice of the group changes (pressed, focused, the group's
 * `disabled` and `orientation`) or its own props change, so pressing an item or moving focus does
 * not re-render the other items.
 */
export const ToggleGroupItem = defineComponent({
  name: "KimakToggleGroupItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: optionalBoolean,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    const { service } = useToggleGroupContext();
    const state = useSelector(service, (snapshot) =>
      selectToggleGroupItemState(snapshot, props.value),
    );

    return (): VNode => {
      // The slice is the item's only reactive read of the machine. `connect()` runs on the
      // plain service (not `tracked`), so a change outside the slice does not re-render this item; the item
      // props depend on the slice alone.
      void state.value;
      const api = connectToggleGroup(service, normalizeProps);
      const tag = props.as ?? "button";
      const itemProps = mergeProps(
        api.getItemProps({ value: props.value, disabled: props.disabled }),
        attrs,
      );
      return h(
        tag,
        tag === "button" ? itemProps : omitNativeButtonAttrs(itemProps),
        slots.default?.(),
      );
    };
  },
});
