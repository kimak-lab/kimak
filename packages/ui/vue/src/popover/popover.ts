import {
  PopoverClose,
  PopoverContent as PopoverContentPart,
  PopoverDescription,
  PopoverPositioner,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
  Portal,
  type PopoverPositionerProps,
} from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";

export type {
  PopoverCloseProps,
  PopoverDescriptionProps,
  PopoverRootProps as PopoverProps,
  PopoverTitleProps,
  PopoverTriggerProps,
} from "@kimak/headless-vue";

/** Props of {@link PopoverContent}. Other attributes go to the content element. */
export interface PopoverContentProps {
  /**
   * Render into a portal so the content escapes clipping ancestors.
   * @default true
   */
  portalled?: boolean;
  /**
   * Portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the positioner wrapper. */
  positionerProps?: Omit<PopoverPositionerProps, "forceMount"> & Record<string, unknown>;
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
 * The popover panel in one part: a portal, the positioner, and the content.
 * Put the title, description, and body inside it.
 */
export const PopoverContent = defineComponent({
  name: "KimakPopoverContentSugar",
  inheritAttrs: false,
  props: {
    portalled: { type: Boolean, default: true },
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    positionerProps: Object as PropType<PopoverContentProps["positionerProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode => {
      const tree = h(
        PopoverPositioner,
        { ...props.positionerProps, forceMount: props.forceMount },
        () =>
          h(PopoverContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, slots),
      );
      return props.portalled ? h(Portal, { container: props.container }, () => tree) : tree;
    };
  },
});

/**
 * The popover root: owns the open state and provides it to the parts. Supports
 * `v-model:open`. A copy of the headless `PopoverRoot`, so the static members
 * below do not leak onto the headless component.
 *
 * The flat parts (`PopoverTrigger`, `PopoverContent`, …) are the primary API;
 * `Popover.Trigger` and the other static members are the same components.
 *
 * @example
 * ```ts
 * h(Popover, null, () => [
 *   h(PopoverTrigger, null, () => "Open"),
 *   h(PopoverContent, null, () => [h(PopoverTitle, null, () => "Dimensions")]),
 * ]);
 * ```
 */
export const Popover = Object.assign(
  { ...PopoverRoot, name: "KimakPopover" } as typeof PopoverRoot,
  {
    Root: PopoverRoot,
    Trigger: PopoverTrigger,
    Content: PopoverContent,
    Title: PopoverTitle,
    Description: PopoverDescription,
    Close: PopoverClose,
  },
);

export { PopoverClose, PopoverDescription, PopoverTitle, PopoverTrigger };
