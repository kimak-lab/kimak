<!--
  @component
  The alert dialog. Owns the open state and provides it to the other parts.
  It renders no element of its own. Supports `bind:open` next to
  `onOpenChange`.

  It is a modal dialog with `role="alertdialog"` whose focus starts on the
  cancel button and which a press outside does not close. Only the machine
  props of the spec reach the machine, so a `modal` passed from untyped code is
  dropped: an alert dialog is always modal.

  ```svelte
  <AlertDialogRoot>
    <AlertDialogTrigger>Delete account</AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogContent>…</AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
  ```
-->
<script lang="ts">
  import { alertDialogVariant, machinePropKeys, splitProps } from "@kimak/core";
  import { alertDialogSpec } from "@kimak/spec";
  import DialogRoot from "../dialog/root.svelte";
  import type { AlertDialogRootProps } from "./types.js";

  type BindableKey = "open" | "onOpenChange";
  const SPEC_KEYS = machinePropKeys(alertDialogSpec);
  // `open` is `$bindable`, so it and its callback are destructured on their own.
  const MACHINE_KEYS = SPEC_KEYS.filter(
    (key): key is Exclude<(typeof SPEC_KEYS)[number], BindableKey> =>
      key !== "open" && key !== "onOpenChange",
  );

  let { children, open = $bindable(), onOpenChange, ...props }: AlertDialogRootProps = $props();
  const machineProps = $derived(splitProps(props, MACHINE_KEYS)[0]);
</script>

<DialogRoot {...machineProps} bind:open {onOpenChange} variant={alertDialogVariant}>
  {@render children?.()}
</DialogRoot>
