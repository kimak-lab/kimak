<!--
  @component
  The `role="tablist"` `<div>` that holds the triggers. While focus is outside
  it, it is the list's only tab stop and forwards focus to the active tab, or
  to the first enabled tab. Name it with `aria-label` or `aria-labelledby`.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useTabsContext } from "./context.js";
  import type { TabsListProps } from "./types.js";

  let { children, as = "div", ...rest }: TabsListProps = $props();
  const { getApi } = useTabsContext();

  // Depends on the whole snapshot: the list's tab stop follows focus.
  const merged = $derived(mergeProps(getApi().getListProps(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
