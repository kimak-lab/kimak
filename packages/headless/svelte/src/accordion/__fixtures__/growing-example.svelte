<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let values = $state(["a"]);
</script>

<button type="button" onclick={() => (values = ["a", "b"])}>Add b</button>
<AccordionRoot defaultValue={["b"]}>
  {#each values as value (value)}
    <AccordionItem {value}>
      <AccordionHeader><AccordionTrigger>{value}</AccordionTrigger></AccordionHeader>
      <AccordionContent>{value} panel</AccordionContent>
    </AccordionItem>
  {/each}
</AccordionRoot>
