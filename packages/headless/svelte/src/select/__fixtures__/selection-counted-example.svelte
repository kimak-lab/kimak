<!-- Three items and the value with a probe each, in a select that stays open: `open` is held by a
     parent that never changes it (a function binding), so the list stays mounted and the choice
     shows what it changes. -->
<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
    SelectValue,
  } from "../index.js";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const names = ["a", "b", "c"];
  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = Object.fromEntries([...names, "trigger", "value"].map((n) => [n, probe(n)]));
</script>

<SelectRoot bind:open={() => true, () => {}} modal={false} defaultValue="a">
  <SelectTrigger aria-label="Letters" {...probes.trigger}>
    <SelectValue {...probes.value} />
  </SelectTrigger>
  <SelectPortal>
    <SelectPositioner>
      <SelectContent>
        {#each names as name (name)}
          <SelectItem value={name} {...probes[name]}>
            <SelectItemText>{name}</SelectItemText>
          </SelectItem>
        {/each}
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
</SelectRoot>
