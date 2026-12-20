import {
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
} from "@kimak/headless-svelte/accordion";
import AccordionComponent from "./accordion.svelte";
import AccordionContent from "./content.svelte";
import AccordionTrigger from "./trigger.svelte";

export {
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
};

/**
 * A stack of sections that each show and hide one region of content: the headless root. Also
 * carries the root (`Accordion.Root`) and the parts as static members (`Accordion.Item`,
 * `Accordion.Header`, `Accordion.Trigger`, `Accordion.Content`, `Accordion.Body`).
 * `Accordion.Trigger` and `Accordion.Content` are the sugar parts, like the flat exports.
 */
export const Accordion = Object.assign(AccordionComponent, {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
  Body: AccordionBody,
});

export { useAccordion } from "@kimak/headless-svelte/accordion";
export type {
  AccordionBodyProps,
  AccordionHeaderProps,
  AccordionItemProps,
  AccordionRootProps,
} from "@kimak/headless-svelte/accordion";
export type { AccordionProps } from "./accordion.svelte";
export type { AccordionContentProps } from "./content.svelte";
export type { AccordionTriggerProps } from "./trigger.svelte";
