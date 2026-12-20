<!--
  @component
  Renders the `<div>` with the secondary text of the toast. Without children it shows the
  description of the toast, and it follows `update()`.
-->
<script lang="ts">
  import { connectToaster } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import type { ToastDescriptionProps } from "./types.js";
  import { useToastPart } from "./use-toast.svelte.js";

  let { as = "div", children, ...rest }: ToastDescriptionProps = $props();
  const { toaster, id, getToast } = useToastPart("ToastDescription");
  const merged = $derived(
    mergeProps(connectToaster(toaster, normalizeProps).getDescriptionProps(id), rest),
  );
</script>

<svelte:element this={as} {...merged}>
  {#if children}
    {@render children()}
  {:else}
    {getToast()?.description}
  {/if}
</svelte:element>
