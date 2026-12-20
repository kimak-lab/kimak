import {
  HoverCardArrow,
  HoverCardContent as HoverCardContentPart,
  HoverCardPortal,
  HoverCardPositioner,
  HoverCardRoot,
  HoverCardTrigger,
} from "@kimak/headless-vue/hover-card";
import { defineComponent, h, type PropType, type VNode } from "vue";

export type { HoverCardRootProps as HoverCardProps } from "@kimak/headless-vue/hover-card";

/** Props of {@link HoverCardContent}. Other attributes go to the content element. */
export interface HoverCardContentProps {
  /**
   * Render into a portal so the card escapes clipping ancestors. With `false` the card renders
   * next to the trigger, so Tab from the trigger reaches the links inside it.
   * @default true
   */
  portalled?: boolean;
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders an arrow that points at the trigger.
   * @default false
   */
  showArrow?: boolean;
  /**
   * Keep the positioner and content mounted while closed.
   * @default false
   */
  forceMount?: boolean;
  /**
   * Host tag of the content element.
   * @default "div"
   */
  as?: string;
}

/**
 * The card with its plumbing: a portal, the positioner, the content, and an arrow when
 * `showArrow` is set, in one part. `side`, `align`, and `sideOffset` are props of the root. Props
 * other than `portalled`, `container`, `showArrow`, `forceMount`, and `as` go to the content.
 */
export const HoverCardContent = defineComponent({
  name: "KimakHoverCardContentSugar",
  inheritAttrs: false,
  props: {
    portalled: { type: Boolean, default: true },
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    showArrow: { type: Boolean, default: false },
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode => {
      const tree = h(HoverCardPositioner, { forceMount: props.forceMount }, () =>
        h(HoverCardContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, () => [
          slots.default?.(),
          props.showArrow ? h(HoverCardArrow) : null,
        ]),
      );
      return props.portalled
        ? h(HoverCardPortal, { container: props.container }, () => tree)
        : tree;
    };
  },
});

/**
 * The hover card root: owns the open state and provides it to `HoverCardTrigger` and
 * `HoverCardContent`. Supports `v-model:open`. It renders no element. A copy of the headless
 * `HoverCardRoot`, so the static members below do not leak onto the headless component.
 *
 * The flat parts (`HoverCardTrigger`, `HoverCardContent`) are the primary API;
 * `HoverCard.Trigger` and the other static members are the same components.
 *
 * A hover card is supplementary: it previews what is behind a link for sighted users and is not
 * announced to screen readers. Everything in it must also be reachable by following the link.
 *
 * @example
 * ```ts
 * h(HoverCard, null, () => [
 *   h(HoverCardTrigger, { href: "/ada" }, () => "Ada Lovelace"),
 *   h(HoverCardContent, null, () => h("p", "Mathematician, wrote the first program.")),
 * ]);
 * ```
 */
export const HoverCard = Object.assign(
  { ...HoverCardRoot, name: "KimakHoverCard" } as typeof HoverCardRoot,
  {
    Root: HoverCardRoot,
    Trigger: HoverCardTrigger,
    Content: HoverCardContent,
  },
);

export { HoverCardTrigger };
