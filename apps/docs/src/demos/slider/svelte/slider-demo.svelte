<script lang="ts">
  import { Label, Slider } from "@kimak/ui-svelte";

  const id = $props.id();
  let value = $state([50]);
</script>

<div class="grid w-full max-w-sm gap-3">
  <div class="flex items-center justify-between">
    <Label {id}>Volume</Label>
    <output class="text-sm text-muted-foreground">{value[0]}</output>
  </div>
  <Slider aria-labelledby={id} bind:value />
</div>
