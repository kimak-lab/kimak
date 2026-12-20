<!-- Two open contents that each hold a button, to check the tab order in document order. -->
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

<AccordionRoot multiple defaultValue={["a", "b"]}>
  {#each ["a", "b"] as value (value)}
    <AccordionItem {value}>
      <AccordionHeader><AccordionTrigger>Trigger {value}</AccordionTrigger></AccordionHeader>
      <AccordionContent>
        <AccordionBody><button type="button">Inside {value}</button></AccordionBody>
      </AccordionContent>
    </AccordionItem>
  {/each}
</AccordionRoot>
