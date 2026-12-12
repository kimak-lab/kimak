<!--
  @component
  The layout part that groups the title and the description. It only lays them out.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useDialogContext } from "./context.js";
  import type { DialogHeaderProps } from "./types.js";

  let { children, as = "div", ...rest }: DialogHeaderProps = $props();
  const { getApi } = useDialogContext();
  const merged = $derived(mergeProps(getApi().getHeaderProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
