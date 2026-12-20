<!-- A trigger and a value with a probe each, around a value that a button changes. The labels
     come from `items`. -->
<script lang="ts">
  import { SelectRoot, SelectTrigger, SelectValue } from "../index.js";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const labels = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
  ];
  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = { trigger: probe("trigger"), value: probe("value") };
  let current = $state("a");
</script>

<button type="button" onclick={() => (current = "b")}>Change</button>
<SelectRoot value={current} items={labels}>
  <SelectTrigger aria-label="Letters" {...probes.trigger}>
    <SelectValue {...probes.value} />
  </SelectTrigger>
</SelectRoot>
