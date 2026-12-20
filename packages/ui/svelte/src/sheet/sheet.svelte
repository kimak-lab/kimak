<!--
  @component
  The sheet root. Owns the open state and renders no element. Supports
  `bind:open` next to `onOpenChange`. Use it with `SheetTrigger` and
  `SheetContent`; the parts are also reachable as `Sheet.Trigger`,
  `Sheet.Content`, and so on.

  ```svelte
  <Sheet>
    <SheetTrigger>Open filters</SheetTrigger>
    <SheetContent side="left">
      <SheetHeader>
        <SheetTitle>Filters</SheetTitle>
        <SheetDescription>Narrow the results.</SheetDescription>
      </SheetHeader>
      <SheetFooter>
        <SheetClose>Done</SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
  ```
-->
<script lang="ts">
  import { SheetRoot, type SheetRootProps } from "@kimak/headless-svelte/sheet";

  /** Props of `Sheet`: the sheet machine props (`open`, `modal`, …) and the parts. */
  export type SheetProps = SheetRootProps;

  let { open = $bindable(), children, ...props }: SheetProps = $props();
</script>

<SheetRoot bind:open {...props}>
  {@render children?.()}
</SheetRoot>
