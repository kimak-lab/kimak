<!--
  @component
  The layout part that groups the actions of the dialog. It only lays them out.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useDialogContext } from "./context.js";
  import type { DialogFooterProps } from "./types.js";

  let { children, as = "div", ...rest }: DialogFooterProps = $props();
  const { getApi } = useDialogContext();
  const merged = $derived(mergeProps(getApi().getFooterProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
