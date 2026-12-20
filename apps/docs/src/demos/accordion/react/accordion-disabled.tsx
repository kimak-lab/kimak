import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-react";

export default function AccordionDisabled() {
  return (
    <Accordion defaultValue={["plan"]} className="w-full max-w-md">
      <AccordionItem value="plan">
        <AccordionTrigger>Plan</AccordionTrigger>
        <AccordionContent>You are on the Free plan.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="invoices" disabled>
        <AccordionTrigger>Invoices</AccordionTrigger>
        <AccordionContent>Download your invoices.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="usage">
        <AccordionTrigger>Usage</AccordionTrigger>
        <AccordionContent>You used 12 of 100 requests.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
