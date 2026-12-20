import {
  TooltipArrow,
  TooltipContent as TooltipContentPart,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from "@kimak/headless-vue/tooltip";
import { defineComponent, h, type PropType, type VNode } from "vue";

export type { TooltipRootProps as TooltipProps } from "@kimak/headless-vue/tooltip";

/** Props of {@link TooltipContent}. Other attributes go to the content element. */
export interface TooltipContentProps {
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /**
   * Renders an arrow that points at the trigger.
   * @default true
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
 * The tooltip bubble with its plumbing: a portal, the positioner, the `role="tooltip"` content,
 * and an arrow, in one part. `side`, `align`, and `sideOffset` are props of the root. Props
 * other than `container`, `showArrow`, `forceMount`, and `as` go to the content.
 */
export const TooltipContent = defineComponent({
  name: "KimakTooltipContentSugar",
  inheritAttrs: false,
  props: {
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    showArrow: { type: Boolean, default: true },
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(TooltipPortal, { container: props.container }, () =>
        h(TooltipPositioner, { forceMount: props.forceMount }, () =>
          h(TooltipContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, () => [
            slots.default?.(),
            props.showArrow ? h(TooltipArrow) : null,
          ]),
        ),
      );
  },
});

/**
 * The tooltip root: owns the open state and provides it to `TooltipTrigger` and
 * `TooltipContent`. Supports `v-model:open`. It renders no element. Put the tooltips of an app or
 * a toolbar inside one `TooltipProvider` to share their delays. A copy of the headless
 * `TooltipRoot`, so the static members below do not leak onto the headless component.
 *
 * The flat parts (`TooltipTrigger`, `TooltipContent`) are the primary API; `Tooltip.Trigger` and
 * the other static members are the same components.
 *
 * A tooltip describes its trigger, it does not name it: an icon-only trigger still needs an
 * `aria-label`.
 *
 * @example
 * ```ts
 * h(TooltipProvider, null, () =>
 *   h(Tooltip, null, () => [
 *     h(TooltipTrigger, { "aria-label": "Save" }, () => h(SaveIcon)),
 *     h(TooltipContent, null, () => "Save the document"),
 *   ]),
 * );
 * ```
 */
export const Tooltip = Object.assign(
  { ...TooltipRoot, name: "KimakTooltip" } as typeof TooltipRoot,
  {
    Root: TooltipRoot,
    Provider: TooltipProvider,
    Trigger: TooltipTrigger,
    Content: TooltipContent,
  },
);

export { TooltipProvider, TooltipTrigger };
