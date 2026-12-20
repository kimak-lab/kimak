<script lang="ts">
  import type { PartRef } from "../../types.js";
  import {
    AccordionBody,
    AccordionContent,
    AccordionHeader,
    AccordionItem,
    AccordionRoot,
    AccordionTrigger,
  } from "../index.js";

  let {
    rootRef,
    itemRef,
    headerRef,
    triggerRef,
    contentRef,
    bodyRef,
    onclick,
  }: {
    rootRef: PartRef<HTMLDivElement>;
    itemRef: PartRef<HTMLDivElement>;
    headerRef: PartRef<HTMLHeadingElement>;
    triggerRef: PartRef<HTMLButtonElement>;
    contentRef: PartRef<HTMLDivElement>;
    bodyRef: PartRef<HTMLDivElement>;
    onclick: () => void;
  } = $props();
</script>

<AccordionRoot defaultValue={["a"]} ref={rootRef} class="root">
  <AccordionItem value="a" ref={itemRef} class="item">
    <AccordionHeader ref={headerRef} class="header">
      <AccordionTrigger ref={triggerRef} class="trigger" {onclick}>A</AccordionTrigger>
    </AccordionHeader>
    <AccordionContent ref={contentRef} class="content">
      <AccordionBody ref={bodyRef} class="body">Panel</AccordionBody>
    </AccordionContent>
  </AccordionItem>
</AccordionRoot>
