<!--
  @component
  A stack of sections that each show and hide one region of content: the headless root `<div>`
  that runs the machine and holds one `AccordionItem` per section. Each item holds an
  `AccordionTrigger` and an `AccordionContent`. Without `multiple` opening an item closes the
  others. Every trigger stays in the tab order, and the arrow keys jump between them. The content
  animates its height to and from its natural size when the Tailwind recipe is installed.
  Supports `bind:value` next to `onValueChange`; the value is always an array, and a bound array
  reaches the accordion only as a new array.

  `Accordion.Root` is the same root, and `Accordion.Item`, `Accordion.Header`,
  `Accordion.Trigger`, `Accordion.Content`, and `Accordion.Body` are the flat parts.

  ```svelte
  <Accordion bind:value>
    <AccordionItem value="shipping">
      <AccordionTrigger>How long does shipping take?</AccordionTrigger>
      <AccordionContent>Three to five working days.</AccordionContent>
    </AccordionItem>
    <AccordionItem value="returns">
      <AccordionTrigger>Can I return an order?</AccordionTrigger>
      <AccordionContent>Yes, within 30 days.</AccordionContent>
    </AccordionItem>
  </Accordion>
  ```
-->
<script lang="ts">
  import { AccordionRoot, type AccordionRootProps } from "@kimak/headless-svelte/accordion";

  /** Props of `Accordion`: the headless root props. */
  export type AccordionProps = AccordionRootProps;

  let { value = $bindable(), children, ...props }: AccordionProps = $props();
</script>

<AccordionRoot bind:value {...props}>
  {@render children?.()}
</AccordionRoot>
