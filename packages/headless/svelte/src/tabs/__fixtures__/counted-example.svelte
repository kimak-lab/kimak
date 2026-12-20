<!-- Four tabs, each trigger and panel with a probe that reports every time it derives its props
     again. The root has none: its consumer props are copied once by `splitProps`, so a probe on it
     would not see the root derive its props (the test counts those through `normalizeProps`). -->
<script lang="ts">
  import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "../index.js";

  let { onCompute, bound = false }: { onCompute: (part: string) => void; bound?: boolean } =
    $props();

  const values = ["a", "b", "c", "d"];
  let value = $state("a");
  // A part reads every consumer prop when it merges them into its part props, so this getter runs
  // once per derivation of that part's props, and at no other time.
  const probe = (part: string) => ({
    get "data-probe"() {
      onCompute(part);
      return undefined;
    },
  });
  const probes = Object.fromEntries(
    values
      .flatMap((item) => [`trigger:${item}`, `content:${item}`])
      .map((part) => [part, probe(part)]),
  );
</script>

{#snippet tabs()}
  <TabsList aria-label="Letters">
    {#each values as item (item)}
      <TabsTrigger value={item} {...probes[`trigger:${item}`]}>{item}</TabsTrigger>
    {/each}
  </TabsList>
  {#each values as item (item)}
    <TabsContent value={item} {...probes[`content:${item}`]}>{item} panel</TabsContent>
  {/each}
{/snippet}

{#if bound}
  <TabsRoot activationMode="manual" bind:value>{@render tabs()}</TabsRoot>
{:else}
  <TabsRoot activationMode="manual" defaultValue="a">{@render tabs()}</TabsRoot>
{/if}
