<!-- A menu whose root is given a variant: its own anatomy and a non-modal default. -->
<script lang="ts">
  import type { DropdownMenuVariant } from "@kimak/core";
  import {
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuPositioner,
    DropdownMenuRoot,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubPositioner,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
  } from "../index.js";

  let { variant }: { variant: DropdownMenuVariant } = $props();
</script>

<DropdownMenuRoot {variant} id="note">
  <DropdownMenuTrigger>Notes</DropdownMenuTrigger>
  <DropdownMenuPortal>
    <DropdownMenuPositioner>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Group</DropdownMenuLabel>
          <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubPositioner>
              <DropdownMenuSubContent>
                <DropdownMenuItem>Print</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSubPositioner>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuItem>
          Paste <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPositioner>
  </DropdownMenuPortal>
</DropdownMenuRoot>
