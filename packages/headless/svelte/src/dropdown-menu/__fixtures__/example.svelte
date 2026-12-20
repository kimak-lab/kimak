<!-- A menu with a trigger, three items (the second disabled), a separator, a submenu with three
     items (the second disabled), and a last item, followed by a button outside the menu. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubPositioner,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
    type DropdownMenuRootProps,
    type DropdownMenuSubProps,
  } from "../index.js";

  let {
    onAction,
    subProps = {},
    forceMount = false,
    extra,
    open = $bindable(),
    ...rootProps
  }: Omit<DropdownMenuRootProps, "children"> & {
    /** Called with the name of the item the user activated. */
    onAction?: (name: string) => void;
    /** Props of the "More" submenu. */
    subProps?: Omit<DropdownMenuSubProps, "children">;
    /** Keeps the positioners and contents mounted while closed. */
    forceMount?: boolean;
    /** Rendered inside the menu content after the last item. */
    extra?: Snippet;
  } = $props();

  const act = (name: string) => () => onAction?.(name);
</script>

<DropdownMenuRoot bind:open {...rootProps}>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner {forceMount}>
      <DropdownMenuContent {forceMount}>
        <DropdownMenuItem onclick={act("copy")}>Copy</DropdownMenuItem>
        <DropdownMenuItem disabled onclick={act("cut")}>Cut</DropdownMenuItem>
        <DropdownMenuItem onclick={act("paste")}>Paste</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub {...subProps}>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubPositioner {forceMount}>
              <DropdownMenuSubContent {forceMount}>
                <DropdownMenuItem onclick={act("save-as")}>Save as</DropdownMenuItem>
                <DropdownMenuItem disabled onclick={act("export")}>Export</DropdownMenuItem>
                <DropdownMenuItem onclick={act("print")}>Print</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSubPositioner>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuItem onclick={act("delete")}>Delete</DropdownMenuItem>
        {@render extra?.()}
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
<button type="button">Outside</button>
