<script lang="ts">
  import {
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";
  import Opener from "./opener.svelte";
</script>

<AccordionRoot disabled>
  <AccordionItem value="a">
    <AccordionHeader><AccordionTrigger>A</AccordionTrigger></AccordionHeader>
    <AccordionContent>Panel</AccordionContent>
  </AccordionItem>
  <Opener />
</AccordionRoot>
