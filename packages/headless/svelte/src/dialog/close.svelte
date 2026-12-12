<!--
  @component
  A button that closes the dialog and returns focus to the trigger. Left
  empty, the Tailwind recipe draws a cross in it; give it an accessible name
  with `aria-label` then.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { useDialogContext } from "./context.js";
  import type { DialogCloseProps } from "./types.js";

  let { children, as = "button", ...rest }: DialogCloseProps = $props();
  const { getApi } = useDialogContext();
  const merged = $derived(mergeProps(getApi().getCloseProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<!-- Two branches, so an empty close button holds no render anchor and the recipe's `:empty` glyph shows. -->

{#if children}
  <svelte:element this={as} {...host}>
    {@render children()}
  </svelte:element>
{:else}
  <svelte:element this={as} {...host}></svelte:element>
{/if}
