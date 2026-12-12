<!-- Four items, each with a probe that reports every time the item derives its props again. -->
<script lang="ts">
  import { ToggleGroupItem, ToggleGroupRoot } from "../index.js";

  let { onCompute, bound = false }: { onCompute: (value: string) => void; bound?: boolean } =
    $props();

  const values = ["a", "b", "c", "d"];
  let value = $state(["a"]);
  // An item reads every consumer prop when it merges them into its part props, so this getter
  // runs once per derivation of that item's props, and at no other time.
  const probes = Object.fromEntries(
    values.map((item) => [
      item,
      {
        get "data-probe"() {
          onCompute(item);
          return undefined;
        },
      },
    ]),
  );
</script>

{#snippet items()}
  {#each values as item (item)}
    <ToggleGroupItem value={item} {...probes[item]}>{item}</ToggleGroupItem>
  {/each}
{/snippet}

{#if bound}
  <ToggleGroupRoot aria-label="Letters" bind:value>{@render items()}</ToggleGroupRoot>
{:else}
  <ToggleGroupRoot aria-label="Letters" defaultValue={["a"]}>{@render items()}</ToggleGroupRoot>
{/if}
