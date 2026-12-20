"use client";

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
  type AccordionRootProps,
  type AccordionTriggerProps as AccordionTriggerPartProps,
} from "@kimak/headless-react/accordion";

/** Props of {@link Accordion}: the accordion machine props (`defaultValue`, `multiple`, …) and the root `<div>` attributes. */
export type AccordionProps = AccordionRootProps;

/**
 * A stack of sections that each show and hide one region of content: the root `<div>` that runs
 * the machine and holds one `AccordionItem` per section. Each item holds an `AccordionTrigger`
 * and an `AccordionContent`. Without `multiple` opening an item closes the others. Every trigger
 * stays in the tab order, and the arrow keys jump between them.
 *
 * The parts are also available as static members (`Accordion.Item`, `Accordion.Trigger`, …) for
 * client components. From a Server Component use the flat names.
 *
 * @example
 * ```tsx
 * <Accordion defaultValue={["shipping"]}>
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
export function Accordion(props: AccordionProps) {
  return <AccordionRoot {...props} />;
}

/** Props of {@link AccordionTrigger}: the headless trigger props plus `headerProps`. */
export interface AccordionTriggerProps extends AccordionTriggerPartProps {
  /**
   * Props forwarded to the heading that wraps the trigger. Pass `render={<h2 />}` to change the
   * heading level so it fits the page outline.
   */
  headerProps?: AccordionHeaderProps;
}

/**
 * The trigger of an item with the heading it belongs in: the `<h3>` header and the `<button>`
 * trigger in one part. Props other than `headerProps` go to the button.
 */
export function AccordionTrigger({ headerProps, ...props }: AccordionTriggerProps) {
  return (
    <AccordionHeader {...headerProps}>
      <AccordionTriggerPart {...props} />
    </AccordionHeader>
  );
}

/** Props of {@link AccordionContent}: the headless content props plus `bodyProps`. */
export interface AccordionContentProps extends AccordionContentPartProps {
  /** Props forwarded to the body `<div>` that wraps the children inside the content. */
  bodyProps?: Omit<AccordionBodyProps, "children">;
}

/**
 * The content of an item with its layout wrapper: the `role="region"` content and the body in
 * one part. The children go into the body, which carries the padding, because the content
 * animates its height to zero. Props other than `bodyProps` go to the content.
 */
export function AccordionContent({ bodyProps, children, ...props }: AccordionContentProps) {
  return (
    <AccordionContentPart {...props}>
      <AccordionBody {...bodyProps}>{children}</AccordionBody>
    </AccordionContentPart>
  );
}

/** The headless root. Same as `AccordionRoot`. */
Accordion.Root = AccordionRoot;
/** One section of the accordion. Same as `AccordionItem`. */
Accordion.Item = AccordionItem;
/** The heading around a trigger. Same as `AccordionHeader`. */
Accordion.Header = AccordionHeader;
/** The heading and the trigger button. Same as {@link AccordionTrigger}. */
Accordion.Trigger = AccordionTrigger;
/** The content and its body. Same as {@link AccordionContent}. */
Accordion.Content = AccordionContent;
/** The layout wrapper inside a content. Same as `AccordionBody`. */
Accordion.Body = AccordionBody;
