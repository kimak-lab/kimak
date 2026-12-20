<script lang="ts">
  import type { Toaster as ToasterStore } from "@kimak/core";
  import { Toaster } from "../index.js";

  let { toaster, onRun }: { toaster: ToasterStore; onRun: () => void } = $props();

  // Creates a toast from an effect, the way an app reports a result. It must not subscribe the
  // effect to the toaster: it would run again for every toast it creates.
  $effect(() => {
    onRun();
    toaster.toast({ id: "from-effect", title: "From an effect" });
    toaster.getSnapshot();
  });
</script>

<Toaster {toaster} />
