<script lang="ts">
  import {
    buttonAttrs,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
  } from "@kimak/ui-svelte";
  import RiArrowRightUpLine from "svelte-remixicon/RiArrowRightUpLine.svelte";
  import RiInformationLine from "svelte-remixicon/RiInformationLine.svelte";
  import RiSettings3Line from "svelte-remixicon/RiSettings3Line.svelte";
</script>

<DropdownMenu>
  <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>Account</DropdownMenuTrigger>
  <DropdownMenuContent class="w-56">
    <DropdownMenuGroup>
      <DropdownMenuLabel>My account</DropdownMenuLabel>
      <DropdownMenuItem>
        <RiSettings3Line aria-hidden="true" />
        Settings
        <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <RiInformationLine aria-hidden="true" />
        Help center
        <DropdownMenuShortcut>⌘/</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <RiArrowRightUpLine aria-hidden="true" />
        Documentation
      </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Email</DropdownMenuItem>
        <DropdownMenuItem>Message</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>More…</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive">
      Log out
      <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
