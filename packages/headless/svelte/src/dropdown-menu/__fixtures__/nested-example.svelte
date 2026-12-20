<!-- A menu with two sibling submenus ("More" and "Share") and, inside "More", a second level
     ("Export"):

     - Actions: Copy, More, Share, Delete
     - More: Save as, Export, Print
     - Export: PDF, PNG
     - Share: Email -->
<script lang="ts">
  import {
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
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
    moreProps = {},
    moreOpen = $bindable(),
    exportProps = {},
    shareDisabled = false,
    ...rootProps
  }: Omit<DropdownMenuRootProps, "children"> & {
    /** Called with the name of the item the user activated. */
    onAction?: (name: string) => void;
    /** Props of the "More" submenu. */
    moreProps?: Omit<DropdownMenuSubProps, "children">;
    /** Binds the open state of the "More" submenu. */
    moreOpen?: boolean;
    /** Props of the "Export" submenu inside "More". */
    exportProps?: Omit<DropdownMenuSubProps, "children">;
    /** Disables the "Share" sub trigger. */
    shareDisabled?: boolean;
  } = $props();

  const act = (name: string) => () => onAction?.(name);
</script>

<DropdownMenuRoot {...rootProps}>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent>
        <DropdownMenuItem onclick={act("copy")}>Copy</DropdownMenuItem>
        <DropdownMenuSub bind:open={moreOpen} {...moreProps}>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubPositioner>
              <DropdownMenuSubContent>
                <DropdownMenuItem onclick={act("save-as")}>Save as</DropdownMenuItem>
                <DropdownMenuSub {...exportProps}>
                  <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubPositioner>
                      <DropdownMenuSubContent>
                        <DropdownMenuItem onclick={act("pdf")}>PDF</DropdownMenuItem>
                        <DropdownMenuItem onclick={act("png")}>PNG</DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSubPositioner>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuItem onclick={act("print")}>Print</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSubPositioner>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger disabled={shareDisabled}>Share</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubPositioner>
              <DropdownMenuSubContent>
                <DropdownMenuItem onclick={act("email")}>Email</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSubPositioner>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuItem onclick={act("delete")}>Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
<button type="button">Outside</button>
