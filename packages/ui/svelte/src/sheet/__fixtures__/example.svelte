<script lang="ts">
  import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    type SheetContentProps,
  } from "../index.js";

  let {
    defaultOpen,
    side,
    showCloseButton,
    closeLabel,
  }: Pick<SheetContentProps, "side" | "showCloseButton" | "closeLabel"> & {
    defaultOpen?: boolean;
  } = $props();
</script>

<Sheet {defaultOpen}>
  <SheetTrigger>Open filters</SheetTrigger>
  <SheetContent class="panel" {side} {showCloseButton} {closeLabel}>
    <SheetHeader>
      <SheetTitle>Filters</SheetTitle>
      <SheetDescription>Narrow the results.</SheetDescription>
    </SheetHeader>
    <input aria-label="Query" />
    <SheetFooter>
      <SheetClose>Done</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
