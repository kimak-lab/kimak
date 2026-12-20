import {
  connectButton,
  createButtonMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  type ButtonApi,
  type ButtonProps as CoreButtonProps,
  type Direction,
} from "@kimak/core";
import { buttonSpec } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { mergeProps } from "../merge-props.js";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import { asProp, createPartContext, optionalBoolean, partProps, type PartProps } from "../part.js";
import { tracked, useMachine } from "../use-machine.js";

/** Host tags `ButtonRoot` can render through `as`. */
export type ButtonAs = "button" | "a";

/** Props of {@link ButtonRoot}: the machine props plus the host tag. */
export interface ButtonRootProps extends CoreButtonProps {
  /**
   * Host tag. `as="a"` composes the button onto a link and drops the native
   * button attributes (`type`, `name`, `value`, `form`, `disabled`).
   * @default "button"
   */
  as?: ButtonAs;
}

/** Props of {@link ButtonIndicator}. Its default tag is `span`. */
export interface ButtonIndicatorProps extends PartProps {}

const BUTTON_MACHINE_KEYS = machinePropKeys(buttonSpec);

const [provideButtonContext, useButtonContext] =
  createPartContext<() => ButtonApi<VuePropTypes>>("Button");

/**
 * The button itself: a native `<button>` (or a link with `as="a"`) that runs
 * the button machine and provides it to its parts.
 */
export const ButtonRoot = defineComponent({
  name: "KimakButtonRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreButtonProps["ids"]>,
    dir: String as PropType<Direction>,
    disabled: optionalBoolean,
    loading: optionalBoolean,
    focusableWhenDisabled: optionalBoolean,
    type: String as PropType<CoreButtonProps["type"]>,
    name: String,
    value: String,
    form: String,
    onPress: Function as PropType<CoreButtonProps["onPress"]>,
    getRootNode: Function as PropType<CoreButtonProps["getRootNode"]>,
    as: asProp<ButtonAs>(),
  },
  setup(props, { slots, attrs }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createButtonMachine, () => {
      const [machineProps] = splitProps(props, BUTTON_MACHINE_KEYS);
      return { ...machineProps, id: props.id ?? defaultId, dir: dir() };
    });

    const getApi = () => connectButton(tracked(service), normalizeProps);
    provideButtonContext(getApi);

    return (): VNode => {
      const merged = mergeProps(getApi().getRootProps(), attrs);
      if (props.as === "a") return h("a", omitNativeButtonAttrs(merged), slots.default?.());
      return h("button", merged, slots.default?.());
    };
  },
});

/**
 * A slot for a loading indicator inside `ButtonRoot`, hidden from assistive
 * technology. It carries `data-loading` so the look can show it only while
 * the button is loading.
 */
export const ButtonIndicator = defineComponent({
  name: "KimakButtonIndicator",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useButtonContext();
    return (): VNode =>
      h(props.as ?? "span", mergeProps(getApi().getIndicatorProps(), attrs), slots.default?.());
  },
});
