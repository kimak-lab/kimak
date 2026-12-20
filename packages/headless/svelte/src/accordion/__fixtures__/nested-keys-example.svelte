<!-- Two triggers of an inner accordion between the triggers of the outer one. -->
<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
</script>

<AccordionRoot defaultValue={["a"]}>
  <AccordionItem value="a">
    <AccordionHeader><AccordionTrigger>Outer a</AccordionTrigger></AccordionHeader>
    <AccordionContent>
      <AccordionRoot defaultValue={["x"]}>
        {#each ["x", "y"] as value (value)}
          <AccordionItem {value}>
            <AccordionHeader><AccordionTrigger>Inner {value}</AccordionTrigger></AccordionHeader>
            <AccordionContent>{value} content</AccordionContent>
          </AccordionItem>
        {/each}
      </AccordionRoot>
    </AccordionContent>
  </AccordionItem>
  <AccordionItem value="b">
    <AccordionHeader><AccordionTrigger>Outer b</AccordionTrigger></AccordionHeader>
    <AccordionContent>b content</AccordionContent>
  </AccordionItem>
</AccordionRoot>
