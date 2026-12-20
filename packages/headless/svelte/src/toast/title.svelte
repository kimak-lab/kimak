<!--
  @component
  Renders the `<div>` with the main text of the toast. Without children it shows the title of the
  toast, and it follows `update()`.
-->
<script lang="ts">
  import { connectToaster } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import type { ToastTitleProps } from "./types.js";
  import { useToastPart } from "./use-toast.svelte.js";

  let { as = "div", children, ...rest }: ToastTitleProps = $props();
  const { toaster, id, getToast } = useToastPart("ToastTitle");
  const merged = $derived(
    mergeProps(connectToaster(toaster, normalizeProps).getTitleProps(id), rest),
  );
</script>

<svelte:element this={as} {...merged}>
  {#if children}
    {@render children()}
  {:else}
    {getToast()?.title}
  {/if}
</svelte:element>
