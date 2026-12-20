<script lang="ts">
  import type { Toaster as ToasterStore } from "@kimak/core";
  import { ToastClose, ToastDescription, ToastRoot, ToastTitle, Toaster } from "../index.js";

  let { toaster, onCompute }: { toaster: ToasterStore; onCompute: (name: string) => void } =
    $props();

  // The page around the region keeps its own state, which a test changes to prove that the toasts
  // do not follow it.
  let count = $state(0);

  /**
   * A probe getter to spread onto a part: `mergeProps` reads every consumer prop when the part's
   * props re-derive, so the getter fires exactly then, and `name` says which part it was.
   */
  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
</script>

<button type="button" onclick={() => (count += 1)}>Page {count}</button>
<Toaster {toaster}>
  {#snippet children(toast)}
    <!-- A derived of the id, which does not change, so the probes do not depend on the toast. -->
    {@const id = toast.id}
    <ToastRoot {...probe(`${id}:root`)}>
      <ToastTitle {...probe(`${id}:title`)} />
      <ToastDescription {...probe(`${id}:description`)} />
      <ToastClose {...probe(`${id}:close`)} />
    </ToastRoot>
  {/snippet}
</Toaster>
