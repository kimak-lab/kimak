<!--
  @component
  A button that closes the popover and returns focus to the trigger.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { usePopoverContext } from "./context.js";
  import type { PopoverCloseProps } from "./types.js";

  let { children, as = "button", ...rest }: PopoverCloseProps = $props();
  const { getApi } = usePopoverContext();
  const merged = $derived(mergeProps(getApi().getCloseProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
