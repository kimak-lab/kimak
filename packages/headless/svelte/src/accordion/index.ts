import AccordionBody from "./body.svelte";
import AccordionContent from "./content.svelte";
import AccordionHeader from "./header.svelte";
import AccordionItem from "./item.svelte";
import AccordionRoot from "./root.svelte";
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
 * The accordion parts as one namespace: `Accordion.Root`, `Accordion.Item`, `Accordion.Header`,
 * `Accordion.Trigger`, `Accordion.Content`, `Accordion.Body`.
 */
export const Accordion = {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
  Body: AccordionBody,
};

export { useAccordion } from "./context.js";
export type {
  AccordionBodyProps,
  AccordionContentProps,
  AccordionHeaderProps,
  AccordionItemProps,
  AccordionRootProps,
  AccordionTriggerProps,
} from "./types.js";
export { accordionAnatomy } from "@kimak/spec";
