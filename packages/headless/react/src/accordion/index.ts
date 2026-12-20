import {
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
} from "./accordion.js";

export {
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
  useAccordion,
  type AccordionBodyProps,
  type AccordionContentProps,
  type AccordionHeaderProps,
  type AccordionItemProps,
  type AccordionRootProps,
  type AccordionTriggerProps,
} from "./accordion.js";
export { accordionAnatomy } from "@kimak/spec";

/**
 * The accordion parts as one namespace: `Accordion.Root`, `Accordion.Item`, `Accordion.Header`,
 * `Accordion.Trigger`, `Accordion.Content`, `Accordion.Body`.
 *
 * Assembled here, outside the `"use client"` module, so the members are client references that
 * Server Components can render too. The flat names (`AccordionTrigger`) are the same components.
 */
export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
  Body: AccordionBody,
};
