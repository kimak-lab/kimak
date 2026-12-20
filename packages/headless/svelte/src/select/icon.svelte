<!--
  @component
  The decorative `<span aria-hidden>` slot inside the trigger for the chevron. Leave it empty for
  the Tailwind recipe to draw a chevron, or put your own icon inside. It has no behavior and needs
  no `SelectRoot`.
-->
<script lang="ts">
  import { selectAnatomy } from "@kimak/spec";
  import { mergeProps } from "../merge-props.js";
  import type { SelectIconProps } from "./types.js";

  let { children, as = "span", ...rest }: SelectIconProps = $props();
  const merged = $derived(mergeProps({ ...selectAnatomy.icon.attrs(), "aria-hidden": true }, rest));
</script>

<!-- Children render in an `{#if}`, so an empty slot has no anchor node and the recipe's `:empty`
     chevron shows. -->
<svelte:element this={as} {...merged}>
  {#if children}
    {@render children()}
  {/if}
</svelte:element>
