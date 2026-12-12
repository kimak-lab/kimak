<!--
  @component
  The button that opens the dialog. Carries `aria-haspopup`, `aria-expanded` and `aria-controls`, and gets focus back when the dialog closes.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { useDialogContext } from "./context.js";
  import type { DialogTriggerProps } from "./types.js";

  let { children, as = "button", ...rest }: DialogTriggerProps = $props();
  const { getApi } = useDialogContext();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
