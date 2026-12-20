<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
</script>

<AccordionRoot defaultValue={["my question / 1"]}>
  <AccordionItem value="my question / 1">
    <AccordionHeader><AccordionTrigger>My question</AccordionTrigger></AccordionHeader>
    <AccordionContent>Answer</AccordionContent>
  </AccordionItem>
</AccordionRoot>
