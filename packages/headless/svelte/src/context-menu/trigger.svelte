<!--
  @component
  The `<div>` that marks the area the menu opens from. A right click, the context menu key,
  Shift+F10, or a long press with a touch or a pen on it opens the menu at the pointer and
  replaces the browser's own menu there. The area has no ARIA attributes and is not focusable. A
  right click on it while the menu is open moves the menu. With `disabled` it does not open the
  menu and the browser's own menu opens instead.

  It follows everything the menu renders except the highlight.
-->
<script lang="ts">
  import { connectContextMenu } from "@kimak/core";
  import { selectShell } from "../dropdown-menu/use-shell-api.svelte.js";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useContextMenuService } from "./context.js";
  import type { ContextMenuTriggerProps } from "./types.js";

  let { children, as = "div", disabled, ...rest }: ContextMenuTriggerProps = $props();
  const service = useContextMenuService();
  // The area is built from the shell of the menu, like the dropdown menu's trigger: it does not
  // follow the highlight. `connect()` gets the plain service, so this slice is its only
  // dependency on the machine.
  const getShell = useSelector(service, selectShell);
  const merged = $derived.by(() => {
    getShell();
    const partProps = connectContextMenu(service, normalizeProps).getTriggerProps({
      disabled: disabled ?? undefined,
    });
    return mergeProps(partProps, rest);
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
