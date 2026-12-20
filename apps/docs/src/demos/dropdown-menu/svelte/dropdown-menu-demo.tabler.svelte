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
  import IconArrowUpRight from "@tabler/icons-svelte/icons/arrow-up-right";
  import IconInfoCircle from "@tabler/icons-svelte/icons/info-circle";
  import IconSettings from "@tabler/icons-svelte/icons/settings";
</script>

<DropdownMenu>
  <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>Account</DropdownMenuTrigger>
  <DropdownMenuContent class="w-56">
    <DropdownMenuGroup>
      <DropdownMenuLabel>My account</DropdownMenuLabel>
      <DropdownMenuItem>
        <IconSettings aria-hidden="true" />
        Settings
        <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <IconInfoCircle aria-hidden="true" />
        Help center
        <DropdownMenuShortcut>⌘/</DropdownMenuShortcut>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <IconArrowUpRight aria-hidden="true" />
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
