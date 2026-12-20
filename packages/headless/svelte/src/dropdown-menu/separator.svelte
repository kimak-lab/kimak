<!--
  @component
  The `role="separator"` line between two sets of items, horizontal like the menu is vertical.
-->
<script lang="ts">
  import { connectDropdownMenu } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuSeparatorProps } from "./types.js";

  let { children, as = "div", ...rest }: DropdownMenuSeparatorProps = $props();
  const { service, getVariant } = useDropdownMenuContext();
  const merged = $derived(
    mergeProps(
      connectDropdownMenu(service, normalizeProps, getVariant()).getSeparatorProps(),
      rest,
    ),
  );
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
