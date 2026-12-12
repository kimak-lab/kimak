import { defineComponent, type PropType, type Slot, type VNode } from "vue";

/**
 * Renders a slot inside its own component, so the slot runs in this component's render effect
 * and not in the one of the component that owns the slot.
 *
 * The root of a list subscribes to the whole snapshot (its tab stop follows focus) and
 * re-renders on every focus move. If it called its default slot itself, every item vnode would
 * be recreated, and Vue force-updates a child component that receives slot content from a
 * render function or a dynamic template slot (`v-for` inside a slot), whatever its props. The
 * items would then re-render with the root, which defeats their `useSelector` subscriptions.
 * Behind this boundary the root's re-render patches one component vnode whose only prop, the
 * slot function, has not changed, so Vue skips it. The slot re-runs only when the owner passes
 * new slot content or a reactive value the slot itself reads changes.
 *
 * Every root that re-renders on its own state and has item parts renders its default slot
 * through it.
 *
 * @example
 * ```ts
 * return () => h(tag, rootProps, slots.default ? h(SlotBoundary, { content: slots.default }) : undefined);
 * ```
 */
export const SlotBoundary = defineComponent({
  name: "KimakSlotBoundary",
  props: {
    /** The slot to render, such as the owner's `slots.default`. */
    content: {
      type: Function as PropType<Slot>,
      required: true,
    },
  },
  setup(props) {
    return (): VNode[] => props.content();
  },
});
