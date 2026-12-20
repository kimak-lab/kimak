<!--
  @component
  The trigger of an item with the heading it belongs in: the `<h3>` `AccordionHeader` and the
  `<button>` `AccordionTrigger` in one part. Attributes and `ref` go to the button; `headerProps`
  reach the heading. Name another heading element with `headerProps={{ as: "h2" }}` so it fits the
  page outline.
-->
<script lang="ts">
  import {
    AccordionHeader,
    AccordionTrigger as AccordionTriggerPart,
    type AccordionHeaderProps,
    type AccordionTriggerProps as HeadlessTriggerProps,
  } from "@kimak/headless-svelte/accordion";

  /** Props of the sugar `AccordionTrigger`: the headless trigger props plus `headerProps`. */
  export interface AccordionTriggerProps extends HeadlessTriggerProps {
    /** Props forwarded to the heading that wraps the trigger. */
    headerProps?: Omit<AccordionHeaderProps, "children">;
  }

  let { children, headerProps = {}, ...props }: AccordionTriggerProps = $props();
</script>

<AccordionHeader {...headerProps}>
  <AccordionTriggerPart {...props}>
    {@render children?.()}
  </AccordionTriggerPart>
</AccordionHeader>
