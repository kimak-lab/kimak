<script lang="ts">
  import { Button, Skeleton } from "@kimak/ui-svelte";

  let loading = $state(true);

  $effect(() => {
    if (!loading) return;
    const timer = setTimeout(() => (loading = false), 2000);
    return () => clearTimeout(timer);
  });
</script>

<section aria-label="Profile" aria-busy={loading} class="grid w-56 gap-2 text-sm">
  {#if loading}
    <span class="sr-only">Loading profile…</span>
    <Skeleton class="h-5 w-32" />
    <Skeleton class="h-5 w-48" />
  {:else}
    <p class="font-medium">Ada Lovelace</p>
    <p class="text-muted-foreground">ada@example.com</p>
  {/if}
</section>
<Button variant="outline" size="sm" disabled={loading} onclick={() => (loading = true)}>
  Reload
</Button>
