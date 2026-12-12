<!--
  @component
  The button that toggles the popover. Carries `aria-expanded` and `aria-controls`, and gets focus back when the popover closes.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { usePopoverContext } from "./context.js";
  import type { PopoverTriggerProps } from "./types.js";

  let { children, as = "button", ...rest }: PopoverTriggerProps = $props();
  const { getApi } = usePopoverContext();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
