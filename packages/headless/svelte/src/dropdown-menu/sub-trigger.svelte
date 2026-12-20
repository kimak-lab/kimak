<!--
  @component
  The `role="menuitem"` that opens a submenu. It is an item of the menu around the submenu and the
  trigger of the submenu: the arrow key that points toward it, Enter, and Space open it, the
  pointer opens it after a short rest, and a click opens it at once. While `disabled` it does not
  open its submenu and does not run your `onclick`.

  It follows two subscriptions: the highlight of the menu around it, for its own id, and the
  state of its submenu. Moving the highlight between the other items does not touch it.
-->
<script lang="ts">
  import {
    connectDropdownMenu,
    getDropdownMenuIds,
    getDropdownMenuParent,
    selectDropdownMenuItemState,
  } from "@kimak/core";
  import { mergeProps } from "../merge-props.js";
  import { normalizeProps } from "../normalize-props.js";
  import { useSelector } from "../use-selector.svelte.js";
  import { useDropdownMenuContext } from "./context.js";
  import type { DropdownMenuSubTriggerProps } from "./types.js";
  import { selectShell } from "./use-shell-api.svelte.js";

  let {
    children,
    disabled,
    textValue,
    as = "div",
    onclick,
    ...rest
  }: DropdownMenuSubTriggerProps = $props();
  const { service, getVariant } = useDropdownMenuContext();
  const parent = getDropdownMenuParent(service);
  if (!parent) {
    throw new Error("[kimak] DropdownMenuSubTrigger must be wrapped in DropdownMenuSub");
  }

  // Two subscriptions: the open state lives in the submenu, the highlight in the menu around it.
  const getShell = useSelector(service, selectShell);
  const triggerId = $derived.by(() => {
    getShell();
    return getDropdownMenuIds(service.getSnapshot().props, getVariant())["sub-trigger"];
  });
  const getParentItem = useSelector(parent, (snapshot) =>
    selectDropdownMenuItemState(snapshot, triggerId),
  );

  const merged = $derived.by(() => {
    getShell();
    getParentItem();
    const partProps = connectDropdownMenu(service, normalizeProps, getVariant()).getSubTriggerProps(
      { disabled, textValue },
    );
    return mergeProps(partProps, rest, disabled ? undefined : { onclick });
  });
</script>

<svelte:element this={as} {...merged}>
  {@render children?.()}
</svelte:element>
