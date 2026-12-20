import {
  AccordionBody,
  AccordionContent as AccordionContentPart,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger as AccordionTriggerPart,
  type AccordionBodyProps,
  type AccordionContentProps as AccordionContentPartProps,
  type AccordionHeaderProps,
  type AccordionTriggerProps as AccordionTriggerPartProps,
} from "@kimak/headless-vue/accordion";
import { asProp, optionalBoolean } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";

export type { AccordionRootProps as AccordionProps } from "@kimak/headless-vue/accordion";

/**
 * Props of {@link AccordionTrigger}: the headless trigger props plus `headerProps`. Other
 * attributes go to the `<button>`.
 */
export interface AccordionTriggerProps extends AccordionTriggerPartProps {
  /**
   * Props forwarded to the heading that wraps the trigger. Pass `{ as: "h2" }` to change the
   * heading level so it fits the page outline.
   */
  headerProps?: AccordionHeaderProps & Record<string, unknown>;
}

/**
 * Props of {@link AccordionContent}: the headless content props plus `bodyProps`. Other
 * attributes go to the `role="region"` content.
 */
export interface AccordionContentProps extends AccordionContentPartProps {
  /** Props forwarded to the body `<div>` that wraps the children inside the content. */
  bodyProps?: AccordionBodyProps & Record<string, unknown>;
}

/**
 * The trigger of an item with the heading it belongs in: the `<h3>` header and the `<button>`
 * trigger in one part. Attributes other than `headerProps` go to the button. A template `ref`
 * receives the component instance, whose `$el` is the heading, not the button.
 */
export const AccordionTrigger = defineComponent({
  name: "KimakAccordionTriggerSugar",
  inheritAttrs: false,
  props: {
    headerProps: Object as PropType<AccordionTriggerProps["headerProps"]>,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(AccordionHeader, props.headerProps ?? null, () =>
        h(AccordionTriggerPart, { ...attrs, as: props.as }, () => slots.default?.()),
      );
  },
});

/**
 * The content of an item with its layout wrapper: the `role="region"` content and the body in
 * one part. The default slot goes into the body, which carries the padding, because the content
 * animates its height to zero. Attributes other than `bodyProps` go to the content.
 */
export const AccordionContent = defineComponent({
  name: "KimakAccordionContentSugar",
  inheritAttrs: false,
  props: {
    bodyProps: Object as PropType<AccordionContentProps["bodyProps"]>,
    forceMount: optionalBoolean,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(AccordionContentPart, { ...attrs, as: props.as, forceMount: props.forceMount }, () =>
        h(AccordionBody, props.bodyProps ?? null, () => slots.default?.()),
      );
  },
});

/**
 * A stack of sections that each show and hide one region of content: the root `<div>` that runs
 * the machine and holds one `AccordionItem` per section. Each item holds an `AccordionTrigger`
 * and an `AccordionContent`. Without `multiple` opening an item closes the others. Every trigger
 * stays in the tab order, and the arrow keys jump between them. Supports `v-model:value`.
 *
 * A copy of the headless `AccordionRoot`, so the static members below do not leak onto the
 * headless component. The flat parts (`AccordionTrigger`, `AccordionContent`, …) are the primary
 * API; `Accordion.Trigger` and the other static members are the same components.
 *
 * @example
 * ```vue
 * <Accordion v-model:value="open">
 *   <AccordionItem value="shipping">
 *     <AccordionTrigger>How long does shipping take?</AccordionTrigger>
 *     <AccordionContent>Three to five working days.</AccordionContent>
 *   </AccordionItem>
 *   <AccordionItem value="returns">
 *     <AccordionTrigger>Can I return an order?</AccordionTrigger>
 *     <AccordionContent>Yes, within 30 days.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export const Accordion = Object.assign(
  { ...AccordionRoot, name: "KimakAccordion" } as typeof AccordionRoot,
  {
    /** The headless root. Same as `AccordionRoot`. */
    Root: AccordionRoot,
    /** One section of the accordion. Same as `AccordionItem`. */
    Item: AccordionItem,
    /** The heading around a trigger. Same as `AccordionHeader`. */
    Header: AccordionHeader,
    /** The heading and the trigger button. Same as {@link AccordionTrigger}. */
    Trigger: AccordionTrigger,
    /** The content and its body. Same as {@link AccordionContent}. */
    Content: AccordionContent,
    /** The layout wrapper inside a content. Same as `AccordionBody`. */
    Body: AccordionBody,
  },
);
