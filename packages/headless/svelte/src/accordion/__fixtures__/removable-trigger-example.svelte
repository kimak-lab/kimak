<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let showTrigger = $state(true);
</script>

<button type="button" onclick={() => (showTrigger = false)}>Remove</button>
<AccordionRoot defaultValue={["a"]}>
  <AccordionItem value="a">
    {#if showTrigger}
      <AccordionHeader><AccordionTrigger>A</AccordionTrigger></AccordionHeader>
    {/if}
    <AccordionContent>Panel a</AccordionContent>
  </AccordionItem>
</AccordionRoot>
