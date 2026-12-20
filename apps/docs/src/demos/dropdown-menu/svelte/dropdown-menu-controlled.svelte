<script lang="ts">
  import {
    Button,
    buttonAttrs,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@kimak/ui-svelte";

  let open = $state(false);
  let action = $state("none");
</script>

<DropdownMenu bind:open>
  <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>Actions</DropdownMenuTrigger>
  <DropdownMenuContent class="w-40">
    <DropdownMenuItem onclick={() => (action = "Copy")}>Copy</DropdownMenuItem>
    <DropdownMenuItem onclick={() => (action = "Paste")}>Paste</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
<Button variant="ghost" onPress={() => (open = true)}>Open the menu</Button>
<p class="text-sm text-muted-foreground">
  The menu is {open ? "open" : "closed"}. Last action: {action}.
</p>
