import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kimak/ui-react";

export default function AccordionHeadingLevel() {
  return (
    <Accordion className="w-full max-w-md">
      <AccordionItem value="install">
        <AccordionTrigger headerProps={{ render: <h2 /> }}>Install the package</AccordionTrigger>
        <AccordionContent>Add it to your project with your package manager.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="import">
        <AccordionTrigger headerProps={{ render: <h2 /> }}>Import the parts</AccordionTrigger>
        <AccordionContent>Import each part by its name from the package.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
