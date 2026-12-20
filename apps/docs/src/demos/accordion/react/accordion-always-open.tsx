"use client";

import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-react";

export default function AccordionAlwaysOpen() {
  const [value, setValue] = useState(["overview"]);

  return (
    <Accordion
      value={value}
      onValueChange={(next) => {
        if (next.length > 0) setValue(next);
      }}
      className="w-full max-w-md"
    >
      <AccordionItem value="overview">
        <AccordionTrigger>Overview</AccordionTrigger>
        <AccordionContent>A summary of your project and its latest activity.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="members">
        <AccordionTrigger>Members</AccordionTrigger>
        <AccordionContent>The people who can open and change this project.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="billing">
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionContent>Your plan, your invoices, and your payment method.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
