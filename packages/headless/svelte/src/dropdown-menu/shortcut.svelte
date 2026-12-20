<!--
  @component
  The `<span>` that shows the keyboard shortcut of the item it is in, such as `⌘K`. It is
  decorative text: the menu does not bind the shortcut.
-->
<script lang="ts">
  import { mergeProps } from "../merge-props.js";
  import { useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuShortcutProps } from "./types.js";

  let { children, as = "span", ...rest }: DropdownMenuShortcutProps = $props();
  const { getVariant } = useDropdownMenuContext();
  const merged = $derived(mergeProps(getVariant().anatomy.shortcut.attrs(), rest));
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
