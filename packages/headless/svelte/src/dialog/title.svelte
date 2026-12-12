<!--
  @component
  Labels the dialog content. While it is rendered, the content's `aria-labelledby` points at it.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useDialogContext } from "./context.js";
  import type { DialogTitleProps } from "./types.js";

  let { children, as = "h2", ...rest }: DialogTitleProps = $props();
  const { getApi } = useDialogContext();
  const merged = $derived(mergeProps(getApi().getTitleProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
