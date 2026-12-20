<script lang="ts">
  import { Button, Progress } from "@kimak/ui-svelte";

  let value = $state(0);
  const complete = $derived(value >= 100);

  $effect(() => {
    if (value >= 100) return;
    const timer = setTimeout(() => (value += 10), 400);
    return () => clearTimeout(timer);
  });
</script>

<Progress {value} aria-label="Uploading photos" class="w-60" />
<span class="w-10 text-sm tabular-nums">{value}%</span>
<span role="status" class="sr-only">{complete ? "Upload complete" : ""}</span>
<Button variant="outline" size="sm" onclick={() => (value = 0)}>Restart</Button>
