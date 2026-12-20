<script lang="ts">
  import {
    buttonAttrs,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@kimak/ui-svelte";
</script>

<DropdownMenu>
  <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>Go to</DropdownMenuTrigger>
  <DropdownMenuContent class="w-40">
    <DropdownMenuItem as="a" href="#profile">Profile</DropdownMenuItem>
    <DropdownMenuItem as="a" href="#billing">Billing</DropdownMenuItem>
    <DropdownMenuItem as="a" href="#settings">Settings</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
