<!-- A combobox with a probe on every structural part and on each of four items. Every part reads
     the consumer's props when it derives its own, so a probe getter runs exactly when its part
     derives again (more than once per derivation, as the props proxy answers key and descriptor
     lookups: compare which parts fired, not how many times). -->
<script lang="ts">
  import {
    ComboboxClear,
    ComboboxContent,
    ComboboxControl,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemText,
    ComboboxLabel,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
    ComboboxTrigger,
    type ComboboxRootProps,
  } from "../index.js";

  let {
    onCompute,
    ...rootProps
  }: Omit<ComboboxRootProps, "children"> & { onCompute: (name: string) => void } = $props();

  const names = ["a", "b", "c", "d"];
  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = Object.fromEntries(
    [
      ...names,
      "control",
      "input",
      "clear",
      "trigger",
      "positioner",
      "content",
      "list",
      "group",
    ].map((name) => [name, probe(name)]),
  );
</script>

<ComboboxRoot id="letters" {...rootProps}>
  <ComboboxControl {...probes.control}>
    <ComboboxInput aria-label="Letters" {...probes.input} />
    <ComboboxClear aria-label="Clear" {...probes.clear} />
    <ComboboxTrigger aria-label="Open" {...probes.trigger} />
  </ComboboxControl>
  <ComboboxPortal>
    <ComboboxPositioner {...probes.positioner}>
      <ComboboxContent {...probes.content}>
        <ComboboxList aria-label="Letters" {...probes.list}>
          <ComboboxGroup {...probes.group}>
            <ComboboxLabel>Letters</ComboboxLabel>
            {#each names as name (name)}
              <ComboboxItem value={name} {...probes[name]}>
                <ComboboxItemText>{name}</ComboboxItemText>
              </ComboboxItem>
            {/each}
          </ComboboxGroup>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
