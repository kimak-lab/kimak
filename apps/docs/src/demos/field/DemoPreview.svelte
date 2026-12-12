<!--
  Preview entry: the one Svelte island that renders any example of this folder. Identical in every
  demo folder; copy it unchanged. The glob is per folder so each component gets its own chunk.
-->
<script lang="ts">
  import type { Component } from "svelte";

  let { example }: { example: string } = $props();

  const examples = import.meta.glob<Component>("./svelte/*.svelte", {
    eager: true,
    import: "default",
  });
  const Example = $derived(examples[`./svelte/${example}.svelte`]);
</script>

{#if Example}
  <Example />
{/if}
