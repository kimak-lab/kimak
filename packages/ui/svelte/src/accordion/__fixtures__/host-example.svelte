<script lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../index.js";

  let {
    rootRef,
    triggerRef,
    contentRef,
  }: {
    rootRef: (node: HTMLElement | null) => void;
    triggerRef: (node: HTMLElement | null) => void;
    contentRef: (node: HTMLElement | null) => void;
  } = $props();
</script>

<Accordion defaultValue={["a"]} ref={rootRef} class="accordion" data-testid="root">
  <AccordionItem value="a" class="item">
    <AccordionTrigger ref={triggerRef} class="trigger">A</AccordionTrigger>
    <AccordionContent ref={contentRef} class="content">Panel</AccordionContent>
  </AccordionItem>
</Accordion>
