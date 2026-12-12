<!-- Two thumbs, each with a probe that reports every time the thumb derives its props again. -->
<script lang="ts">
  import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "../index.js";

  let { onCompute, bound = false }: { onCompute: (index: number) => void; bound?: boolean } =
    $props();

  const LABELS = ["Minimum", "Maximum"];
  let value = $state([20, 80]);
  // A thumb reads every consumer prop when it merges them into its part props, so this getter
  // runs once per derivation of that thumb's props, and at no other time.
  const probes = [0, 1].map((index) => ({
    get "data-probe"() {
      onCompute(index);
      return undefined;
    },
  }));
</script>

{#snippet parts()}
  <SliderTrack><SliderRange /></SliderTrack>
  {#each [0, 1] as index (index)}
    <SliderThumb {index} aria-label={LABELS[index]} {...probes[index]} />
  {/each}
{/snippet}

{#if bound}
  <SliderRoot bind:value>{@render parts()}</SliderRoot>
{:else}
  <SliderRoot defaultValue={[20, 80]}>{@render parts()}</SliderRoot>
{/if}
