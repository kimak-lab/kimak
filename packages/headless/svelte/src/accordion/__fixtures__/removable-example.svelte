<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let values = $state(["a", "b", "c"]);
</script>

<button type="button" onclick={() => (values = values.filter((value) => value !== "b"))}>
  Remove b
</button>
<AccordionRoot defaultValue={["b"]}>
  {#each values as value (value)}
    <AccordionItem {value}>
      <AccordionHeader><AccordionTrigger>{value}</AccordionTrigger></AccordionHeader>
      <AccordionContent>{value} panel</AccordionContent>
    </AccordionItem>
  {/each}
</AccordionRoot>
