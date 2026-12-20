<!--
  @component
  The decorative `<span aria-hidden>` mark of a checkbox item or a radio item. Mounted while the
  item is checked or indeterminate, with `forceMount`, and until its exit animation finishes when
  it leaves. Its `data-state` follows the item's. Put your icon inside, or leave it empty for the
  Tailwind recipe to draw the mark.
-->
<script lang="ts">
  import { connectDropdownMenu, getDropdownMenuCheckedState } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { usePresence } from "../use-presence.svelte.js";
  import { useDropdownMenuContext, useDropdownMenuItemContext } from "./context.js";
  import type { DropdownMenuItemIndicatorProps } from "./types.js";

  let {
    children,
    as = "span",
    forceMount = false,
    ...rest
  }: DropdownMenuItemIndicatorProps = $props();
  const { service, getVariant } = useDropdownMenuContext();
  const item = useDropdownMenuItemContext();
  const presence = usePresence(() => ({
    present: getDropdownMenuCheckedState(item.getChecked()) !== "unchecked",
    forceMount,
  }));

  // Follows the item's checked state and the consumer's props, not the menu.
  const merged = $derived(
    mergeProps(
      connectDropdownMenu(service, normalizeProps, getVariant()).getItemIndicatorProps({
        checked: item.getChecked(),
      }),
      { ref: presence.ref },
      rest,
    ),
  );
</script>

<!-- Children render in an `{#if}`, so an empty indicator has no anchor node and the recipe's
     `:empty` mark shows. -->
{#if presence.mounted}
  <svelte:element this={as} {...merged}>
    {#if children}
      {@render children()}
    {/if}
  </svelte:element>
{/if}
