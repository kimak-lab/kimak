<!--
  @component
  Describes the dialog content. While it is rendered, the content's `aria-describedby` points at it.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useDialogContext } from "./context.js";
  import type { DialogDescriptionProps } from "./types.js";

  let { children, as = "p", ...rest }: DialogDescriptionProps = $props();
  const { getApi } = useDialogContext();
  const merged = $derived(mergeProps(getApi().getDescriptionProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
