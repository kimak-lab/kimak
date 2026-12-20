<script lang="ts">
  import {
    buttonAttrs,
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@kimak/ui-svelte";

  const placements = [
    { label: "Top", side: "top", align: "center" },
    { label: "Right", side: "right", align: "start" },
    { label: "Bottom end", side: "bottom", align: "end" },
    { label: "Left", side: "left", align: "start" },
  ] as const;
</script>

{#each placements as { label, side, align } (label)}
  <DropdownMenu {side} {align}>
    <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>{label}</DropdownMenuTrigger>
    <DropdownMenuContent class="w-32">
      <DropdownMenuItem>Copy</DropdownMenuItem>
      <DropdownMenuItem>Paste</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
{/each}
