<script lang="ts">
  import {
    buttonAttrs,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@kimak/ui-svelte";

  const sides = ["top", "right", "bottom", "left"] as const;
</script>

{#each sides as side (side)}
  <Sheet>
    <SheetTrigger {...buttonAttrs({ variant: "outline" })} class="capitalize">{side}</SheetTrigger>
    <SheetContent {side}>
      <SheetHeader>
        <SheetTitle>From the {side}</SheetTitle>
        <SheetDescription>This sheet is fixed to the {side} edge of the screen.</SheetDescription>
      </SheetHeader>
    </SheetContent>
  </Sheet>
{/each}
