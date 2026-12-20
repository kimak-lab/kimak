<!--
  @component
  The sheet. Owns the open state and provides it to the other parts. It
  renders no element of its own. Supports `bind:open` next to `onOpenChange`.

  It is a dialog attached to a screen edge. The edge (`data-side`) is look, so
  the sugar `SheetContent` writes it; nothing here knows about it.

  ```svelte
  <SheetRoot>
    <SheetTrigger>Open filters</SheetTrigger>
    <SheetPortal>
      <SheetOverlay />
      <SheetContent>…</SheetContent>
    </SheetPortal>
  </SheetRoot>
  ```
-->
<script lang="ts">
  import { machinePropKeys, sheetVariant, splitProps } from "@kimak/core";
  import { sheetSpec } from "@kimak/spec";
  import DialogRoot from "../dialog/root.svelte";
  import type { SheetRootProps } from "./types.js";

  type BindableKey = "open" | "onOpenChange";
  const SPEC_KEYS = machinePropKeys(sheetSpec);
  // `open` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "open" && key !== "onOpenChange",
  );

  let { children, open = $bindable(), onOpenChange, ...props }: SheetRootProps = $props();
  const machineProps = $derived(splitProps(props, MACHINE_KEYS)[0]);
</script>

<DialogRoot {...machineProps} bind:open {onOpenChange} variant={sheetVariant}>
  {@render children?.()}
</DialogRoot>
