import type { Direction } from "@kimak/core";
import {
  defineComponent,
  inject,
  provide,
  type InjectionKey,
  type PropType,
  type VNode,
} from "vue";

const DirectionKey: InjectionKey<() => Direction> = Symbol("kimak-direction");

const readLtr = (): Direction => "ltr";

/**
 * Sets the text direction for every Kimak component below it. Changing `dir`
 * after mount updates those components.
 *
 * @example
 * ```ts
 * h(DirectionProvider, { dir: "rtl" }, () => h(App));
 * ```
 */
export const DirectionProvider = defineComponent({
  name: "KimakDirectionProvider",
  props: {
    /** Text direction of the subtree. */
    dir: {
      type: String as PropType<Direction>,
      required: true,
    },
  },
  setup(props, { slots }) {
    // A getter, not the value: reading it inside a machine's `getProps` keeps
    // the dependency on the provider's prop.
    provide(DirectionKey, () => props.dir);
    return (): VNode[] | undefined => slots.default?.();
  },
});

/**
 * Returns a getter for the text direction a component should use: its own
 * `dir` prop when set, else the nearest {@link DirectionProvider}, else `"ltr"`.
 *
 * Call it in `setup()` and call the getter where it is read, such as inside
 * the `getProps` of `useMachine`, so later changes reach the machine.
 *
 * @param dir Reads the component's own `dir` prop.
 *
 * @example
 * ```ts
 * const dir = useDirection(() => props.dir);
 * const service = useMachine(createButtonMachine, () => ({ ...props, dir: dir() }));
 * ```
 */
export function useDirection(dir?: () => Direction | undefined): () => Direction {
  const inherited = inject(DirectionKey, readLtr);
  return () => dir?.() ?? inherited();
}
