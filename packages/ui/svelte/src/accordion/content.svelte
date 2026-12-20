<!--
  @component
  The content of an item with its layout wrapper: the `role="region"` `AccordionContent` and the
  `AccordionBody` in one part. The children go into the body, which carries the padding, because
  the content animates its height to zero. Attributes and `ref` go to the content; `bodyProps`
  reach the body. Mounted while open and until its exit animation finishes.
-->
<script lang="ts">
  import {
    AccordionBody,
    AccordionContent as AccordionContentPart,
    type AccordionBodyProps,
    type AccordionContentProps as HeadlessContentProps,
  } from "@kimak/headless-svelte/accordion";

  /** Props of the sugar `AccordionContent`: the headless content props plus `bodyProps`. */
  export interface AccordionContentProps extends HeadlessContentProps {
    /** Props forwarded to the body `<div>` that wraps the children inside the content. */
    bodyProps?: Omit<AccordionBodyProps, "children">;
  }

  let { children, bodyProps = {}, ...props }: AccordionContentProps = $props();
</script>

<AccordionContentPart {...props}>
  <AccordionBody {...bodyProps}>
    {@render children?.()}
  </AccordionBody>
</AccordionContentPart>
