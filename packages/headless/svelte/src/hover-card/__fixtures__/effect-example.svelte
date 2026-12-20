<script lang="ts">
  import Example from "./example.svelte";
  import FocusMover from "./focus-mover.svelte";

  let {
    onRun,
    target = "none",
  }: { onRun: () => void; target?: "none" | "trigger" | "link" | "outside" } = $props();
</script>

<Example defaultOpen />
<FocusMover {onRun} {target} />
