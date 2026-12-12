<!--
  @component
  Labels the popover content. While it is rendered, the content's `aria-labelledby` points at it.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePopoverContext } from "./context.js";
  import type { PopoverTitleProps } from "./types.js";

  let { children, as = "h2", ...rest }: PopoverTitleProps = $props();
  const { getApi } = usePopoverContext();
  const merged = $derived(mergeProps(getApi().getTitleProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
