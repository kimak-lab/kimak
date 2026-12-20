<script lang="ts">
  import {
    AccordionBody,
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
</script>

<AccordionRoot defaultValue={["a"]} as="section">
  <AccordionItem value="a" as="article">
    <AccordionHeader as="h2">
      <AccordionTrigger as="span" data-custom="">A</AccordionTrigger>
    </AccordionHeader>
    <AccordionContent as="aside">
      <AccordionBody as="p">Panel</AccordionBody>
    </AccordionContent>
  </AccordionItem>
</AccordionRoot>
