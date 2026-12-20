<!--
  @component
  Renders the `<button>` that dismisses the toast. Its `aria-label` is the `closeLabel` of the toaster (`Close` by default); pass your own
  `aria-label` for another language. Leave it empty for the Tailwind recipe to draw a cross, or
  put your own icon inside. It renders nothing while the toast is not `dismissible`. With `as` it
  composes onto another element and drops the native button attributes (`type`) when that
  element is not a button.
-->
<script lang="ts">
  import { connectToaster, omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import type { ToastCloseProps } from "./types.js";
  import { useToastPart } from "./use-toast.svelte.js";

  let { as = "button", children, ...rest }: ToastCloseProps = $props();
  const { toaster, id, getToast } = useToastPart("ToastClose");
  const dismissible = $derived(getToast()?.dismissible ?? false);
  const merged = $derived(
    mergeProps(connectToaster(toaster, normalizeProps).getCloseProps(id), rest),
  );
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

{#if dismissible}
  <svelte:element this={as} {...host}>
    {#if children}
      {@render children()}
    {/if}
  </svelte:element>
{/if}
