<script lang="ts">
  import { Slider } from "@kimak/ui-svelte";
</script>

<div class="flex h-48 gap-8">
  <Slider orientation="vertical" aria-label="Bass" defaultValue={[70]} />
  <Slider orientation="vertical" aria-label="Mid" defaultValue={[50]} />
  <Slider orientation="vertical" aria-label="Treble" defaultValue={[30]} />
</div>
