import { Teleport, defineComponent, h, onMounted, ref, type PropType, type VNode } from "vue";

/**
 * Renders its children into `container` (default `document.body`) with
 * `Teleport`, so overlays escape ancestors that clip or stack them.
 *
 * It renders nothing until mounted, so server and client markup agree.
 */
export const Portal = defineComponent({
  name: "KimakPortal",
  props: {
    /** Element to render into. Defaults to `document.body`. */
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
  },
  setup(props, { slots }) {
    const mounted = ref(false);
    onMounted(() => {
      mounted.value = true;
    });

    return (): VNode | VNode[] | null | undefined => {
      if (!mounted.value) return null;
      return h(Teleport as never, { to: props.container ?? "body" }, slots.default?.());
    };
  },
});
