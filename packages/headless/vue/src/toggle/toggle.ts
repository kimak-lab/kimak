import {
  connectToggle,
  createToggleMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  type Direction,
  type ToggleApi,
  type ToggleProps as CoreToggleProps,
} from "@kimak/core";
import { toggleSpec } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { asProp, createPartContext, optionalBoolean } from "../part.js";
import { tracked, useMachine } from "../use-machine.js";

/**
 * Props of {@link ToggleRoot}: the toggle machine props (`pressed`, `defaultPressed`,
 * `onPressedChange`, `disabled`, …) and the host tag. Other attributes go to the `<button>`.
 * Supports `v-model:pressed`.
 */
export interface ToggleRootProps extends CoreToggleProps {
  /**
   * Host tag. Adapter-local composition, not a portable contract. Any tag other than `button`
   * drops the native button attributes (`type`, `disabled`, …); it then has to provide focus and
   * keyboard activation itself.
   *
   * @default "button"
   */
  as?: string;
}

interface ToggleContext {
  getApi: () => ToggleApi<VuePropTypes>;
}

const TOGGLE_MACHINE_KEYS = machinePropKeys(toggleSpec);

const [provideToggleContext, useToggleContext] = createPartContext<ToggleContext>("Toggle");

/**
 * Reads the api of the nearest {@link ToggleRoot} (`pressed`, `disabled`, `setPressed`,
 * `toggle`, and `getRootProps`). Returns a getter, so a read in a render function or `computed`
 * stays reactive.
 *
 * @example
 * ```ts
 * const getToggle = useToggle();
 * return () => (getToggle().pressed ? h(VolumeOffIcon) : h(VolumeIcon));
 * ```
 */
export function useToggle(): () => ToggleApi<VuePropTypes> {
  return useToggleContext().getApi;
}

/**
 * Renders the `<button aria-pressed>` and runs the toggle machine. Click, Space, and Enter turn
 * it on or off. Children inside it can read the state with {@link useToggle}. Supports
 * `v-model:pressed` next to `onPressedChange`.
 */
export const ToggleRoot = defineComponent({
  name: "KimakToggleRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreToggleProps["ids"]>,
    dir: String as PropType<Direction>,
    pressed: optionalBoolean,
    defaultPressed: optionalBoolean,
    disabled: optionalBoolean,
    onPressedChange: Function as PropType<CoreToggleProps["onPressedChange"]>,
    getRootNode: Function as PropType<CoreToggleProps["getRootNode"]>,
    as: asProp(),
  },
  emits: {
    "update:pressed": (_pressed: boolean) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createToggleMachine, () => {
      const [machineProps] = splitProps(props, TOGGLE_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        onPressedChange: (pressed: boolean) => {
          emit("update:pressed", pressed);
          props.onPressedChange?.(pressed);
        },
      };
    });

    const getApi = () => connectToggle(tracked(service), normalizeProps);
    provideToggleContext({ getApi });

    return (): VNode => {
      const tag = props.as ?? "button";
      const rootProps = mergeProps(getApi().getRootProps(), attrs);
      return h(
        tag,
        tag === "button" ? rootProps : omitNativeButtonAttrs(rootProps),
        slots.default?.(),
      );
    };
  },
});
