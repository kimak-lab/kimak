<!-- A field label and description with a probe each, around the example combobox. -->
<script lang="ts">
  import { FieldDescription, FieldLabel, FieldRoot } from "../../field/index.js";
  import Example from "./example.svelte";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = { label: probe("label"), description: probe("description") };
</script>

<FieldRoot>
  <FieldLabel {...probes.label}>Fruit</FieldLabel>
  <Example label={null} inputProps={{ "aria-label": "Fruit" }} />
  <FieldDescription {...probes.description}>Pick one.</FieldDescription>
</FieldRoot>
