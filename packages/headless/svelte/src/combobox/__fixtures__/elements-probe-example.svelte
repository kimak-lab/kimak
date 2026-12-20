<!-- A list of elements with probes: the list's own props are counted through a probe getter, and
     the child counts its mounts. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";
  import { fruitItems } from "./helpers.js";
  import Probe from "./probe.svelte";

  let { onCompute, onMount }: { onCompute: () => void; onMount: () => void } = $props();
</script>

<ComboboxRoot id="fruit" items={fruitItems}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList
          aria-label="Fruits"
          {...{
            get "data-probe"() {
              onCompute();
              return undefined;
            },
          }}
        >
          <Probe {onMount} />
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
