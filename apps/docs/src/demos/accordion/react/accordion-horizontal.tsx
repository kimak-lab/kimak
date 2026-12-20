import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-react";

export default function AccordionHorizontal() {
  return (
    <Accordion orientation="horizontal" className="w-full max-w-xl">
      <AccordionItem value="design" className="px-3">
        <AccordionTrigger>Design</AccordionTrigger>
        <AccordionContent>Sketch the screens.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="build" className="px-3">
        <AccordionTrigger>Build</AccordionTrigger>
        <AccordionContent>Write the code.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="ship" className="px-3">
        <AccordionTrigger>Ship</AccordionTrigger>
        <AccordionContent>Release it to your users.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
