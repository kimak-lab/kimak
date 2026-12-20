import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-react";

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["shipping"]} className="w-full max-w-md">
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>Orders arrive in three to five working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I return an order?</AccordionTrigger>
        <AccordionContent>
          Yes. Send it back within 30 days and we refund the full price.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="payment">
        <AccordionTrigger>Which payment methods do you accept?</AccordionTrigger>
        <AccordionContent>We accept credit cards and bank transfers.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
