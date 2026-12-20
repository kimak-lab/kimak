<script lang="ts">
  import { untrack } from "svelte";
  import { useTooltip } from "../index.js";

  let { onRun }: { onRun: () => void } = $props();
  const getTooltip = useTooltip();

  // `setOpen` sends an event to the machine, and the machine tells its subscribers while the
  // effect runs. Whatever they read must not become a dependency of this effect.
  $effect(() => {
    onRun();
    // Only the api read is untracked: `setOpen` itself runs in the effect's context.
    untrack(getTooltip).setOpen(true);
  });
</script>
