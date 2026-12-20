<!--
  @component
  The button that shows the chosen option and opens the list, with the chevron: the headless
  trigger with an icon slot after its children, which the recipe draws as a chevron while it is
  empty. Pass an `icon` snippet to put your own icon there. Attributes and `ref` go to the
  button; `hiddenInputProps` reaches the hidden input. Name it with a `<label for>`, a
  `FieldLabel`, or `aria-label`: its content is the value, not its name. `size` is a look prop,
  written as `data-size`; a `data-size` attribute passed directly wins.
-->
<script lang="ts">
  import {
    SelectIcon,
    SelectTrigger as SelectTriggerPart,
    type SelectTriggerProps as SelectTriggerPartProps,
  } from "@kimak/headless-svelte/select";
  import type { Snippet } from "svelte";
  import { selectTriggerAttrs, type SelectSize } from "./select-attrs.js";

  /** Props of the sugar `SelectTrigger`: the headless trigger props plus the look props. */
  export interface SelectTriggerProps extends SelectTriggerPartProps {
    /**
     * The size, written as `data-size`; the heights match the Input sizes. A `data-size`
     * attribute passed directly wins.
     * @default "md"
     */
    size?: SelectSize;
    /**
     * An icon for the slot after the children, such as your own chevron. It replaces the chevron
     * the recipe draws while the slot is empty. Omit it to keep the drawn chevron.
     */
    icon?: Snippet;
  }

  let { children, size, icon, ...props }: SelectTriggerProps = $props();
  const look = $derived(selectTriggerAttrs({ size }));
</script>

<SelectTriggerPart {...look} {...props}>
  {@render children?.()}
  <!-- Two branches, so an omitted `icon` leaves the slot with no content at all and the
       recipe's `:empty` chevron shows. -->
  {#if icon}
    <SelectIcon>{@render icon()}</SelectIcon>
  {:else}
    <SelectIcon />
  {/if}
</SelectTriggerPart>
