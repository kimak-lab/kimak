<script lang="ts">
  import { untrack } from "svelte";
  import { useContextMenu } from "../index.js";

  let { onRun }: { onRun: () => void } = $props();
  const getContextMenu = useContextMenu();

  // `setOpen` sends an event to the machine, and the machine tells its subscribers while the
  // effect runs. Whatever they read must not become a dependency of this effect.
  $effect(() => {
    onRun();
    // Only the api read is untracked: `setOpen` itself runs in the effect's context.
    untrack(getContextMenu).setOpen(true, { point: { x: 5, y: 6 } });
  });
</script>
