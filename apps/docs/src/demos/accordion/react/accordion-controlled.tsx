"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from "@kimak/ui-react";

const sections = ["profile", "security", "notifications"];

export default function AccordionControlled() {
  const [value, setValue] = useState<string[]>([]);

  return (
    <>
      <Accordion multiple value={value} onValueChange={setValue} className="w-full max-w-md">
        <AccordionItem value="profile">
          <AccordionTrigger>Profile</AccordionTrigger>
          <AccordionContent>Change your name and your photo.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="security">
          <AccordionTrigger>Security</AccordionTrigger>
          <AccordionContent>Choose a password and set up two-step sign in.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="notifications">
          <AccordionTrigger>Notifications</AccordionTrigger>
          <AccordionContent>Pick the emails you want to receive.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Button variant="outline" size="sm" onClick={() => setValue(sections)}>
        Open all
      </Button>
      <Button variant="outline" size="sm" onClick={() => setValue([])}>
        Close all
      </Button>
      <p className="text-sm text-muted-foreground">
        Open sections: {value.length > 0 ? value.join(", ") : "none"}.
      </p>
    </>
  );
}
