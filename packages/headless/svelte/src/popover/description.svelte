<!--
  @component
  Describes the popover content. While it is rendered, the content's `aria-describedby` points at it.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { usePopoverContext } from "./context.js";
  import type { PopoverDescriptionProps } from "./types.js";

  let { children, as = "p", ...rest }: PopoverDescriptionProps = $props();
  const { getApi } = usePopoverContext();
  const merged = $derived(mergeProps(getApi().getDescriptionProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
