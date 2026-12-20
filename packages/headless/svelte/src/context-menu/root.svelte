<!--
  @component
  The context menu. Owns the machine and provides it, with its variant, to the other parts. It
  renders no element of its own and does not follow the highlight. A `ContextMenuSub` inside
  creates the machine of a submenu.

  It is the dropdown menu under the context menu variant: the menu opens at the pointer, with its
  top start corner on it. Only the machine props of the spec reach the machine, so an `open`, a
  `side`, or an `align` passed from untyped code is dropped. There is no `open`, so no
  `bind:open`; `onOpenChange` reports every change.

  ```svelte
  <ContextMenuRoot>
    <ContextMenuTrigger>Right click here</ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuPositioner>
        <ContextMenuContent aria-label="Actions">
          <ContextMenuItem onclick={copy}>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenuPositioner>
    </ContextMenuPortal>
  </ContextMenuRoot>
  ```
-->
<script lang="ts">
  import { contextMenuVariant, machinePropKeys, splitProps } from "@kimak/core";
  import { contextMenuSpec } from "@kimak/spec";
  import DropdownMenuRoot from "../dropdown-menu/root.svelte";
  import type { ContextMenuRootProps } from "./types.js";

  const MACHINE_KEYS = machinePropKeys(contextMenuSpec);

  let { children, ...props }: ContextMenuRootProps = $props();
  const machineProps = $derived(splitProps(props, MACHINE_KEYS)[0]);
</script>

<DropdownMenuRoot {...machineProps} variant={contextMenuVariant}>
  {@render children?.()}
</DropdownMenuRoot>
