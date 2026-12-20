<!--
  @component
  The `<button>` that opens and closes the content. Click, Enter, and Space
  toggle it through the native button. It is natively `disabled` while the
  collapsible is disabled, and `aria-expanded` and `aria-controls` describe
  the content.
-->
<script lang="ts">
  import { omitNativeButtonAttrs } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { useCollapsibleContext } from "./context.js";
  import type { CollapsibleTriggerProps } from "./types.js";

  let { children, as = "button", ...rest }: CollapsibleTriggerProps = $props();
  const { getApi } = useCollapsibleContext();
  const merged = $derived(mergeProps(getApi().getTriggerProps(), rest));
  const host = $derived(as === "button" ? merged : omitNativeButtonAttrs(merged));
</script>

<svelte:element this={as} {...host}>
  {@render children?.()}
</svelte:element>
