<script lang="ts">
  import type { Toaster as ToasterStore } from "@kimak/core";
  import { ToastRoot, ToastTitle, Toaster } from "../index.js";

  let { toaster, onRef }: { toaster: ToasterStore; onRef: (node: HTMLElement | null) => void } =
    $props();
</script>

<Toaster {toaster}>
  <ToastRoot ref={onRef}>
    <ToastTitle />
  </ToastRoot>
</Toaster>
