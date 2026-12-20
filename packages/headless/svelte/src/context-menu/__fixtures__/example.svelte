<!-- An area with a context menu: three items (the second disabled), a separator, a submenu with
     three items (the second disabled), and a last item, followed by a button outside the area. -->
<script lang="ts">
  import { DropdownMenuItem } from "../../dropdown-menu/index.js";
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
    ContextMenuSeparator,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubPositioner,
    ContextMenuSubTrigger,
    ContextMenuTrigger,
    type ContextMenuRootProps,
    type ContextMenuSubProps,
    type ContextMenuTriggerProps,
  } from "../index.js";

  let {
    onAction,
    subProps = {},
    areaProps = {},
    forceMount = false,
    inside,
    extra,
    ...rootProps
  }: Omit<ContextMenuRootProps, "children"> & {
    /** Called with the name of the item the user activated. */
    onAction?: (name: string) => void;
    /** Props of the "More" submenu. */
    subProps?: Omit<ContextMenuSubProps, "children">;
    /** Props of the area. */
    areaProps?: Omit<ContextMenuTriggerProps, "children">;
    /** Keeps the positioners and contents mounted while closed. */
    forceMount?: boolean;
    /** Rendered inside the area, after its text. */
    inside?: "inner" | "field";
    /** Rendered inside the menu content after the last item. */
    extra?: "link" | "dropdown-item";
  } = $props();

  const act = (name: string) => () => onAction?.(name);
</script>

<ContextMenuRoot {...rootProps}>
  <ContextMenuTrigger {...areaProps}>
    Right click here
    {#if inside === "inner"}
      <span data-testid="inner">Inner</span>
    {:else if inside === "field"}
      <input aria-label="Name" />
    {/if}
  </ContextMenuTrigger>
  <ContextMenuPortal>
    <ContextMenuPositioner {forceMount}>
      <ContextMenuContent aria-label="Actions" {forceMount}>
        <ContextMenuItem onclick={act("copy")}>Copy</ContextMenuItem>
        <ContextMenuItem disabled onclick={act("cut")}>Cut</ContextMenuItem>
        <ContextMenuItem onclick={act("paste")}>Paste</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub {...subProps}>
          <ContextMenuSubTrigger>More</ContextMenuSubTrigger>
          <ContextMenuPortal>
            <ContextMenuSubPositioner {forceMount}>
              <ContextMenuSubContent {forceMount}>
                <ContextMenuItem onclick={act("save-as")}>Save as</ContextMenuItem>
                <ContextMenuItem disabled onclick={act("export")}>Export</ContextMenuItem>
                <ContextMenuItem onclick={act("print")}>Print</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSubPositioner>
          </ContextMenuPortal>
        </ContextMenuSub>
        <ContextMenuItem onclick={act("delete")}>Delete</ContextMenuItem>
        {#if extra === "link"}
          <ContextMenuItem as="a" href="/docs" onclick={act("docs")}>Docs</ContextMenuItem>
        {:else if extra === "dropdown-item"}
          <DropdownMenuItem onclick={act("docs")}>Docs</DropdownMenuItem>
        {/if}
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
<button type="button">Outside</button>
