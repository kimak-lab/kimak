<!-- The `item` snippet with a probe on each option, to see which options derive their props
     again when typing narrows the list. With `showIndex` the position is a prop of the item. -->
<script lang="ts">
  import {
    ComboboxContent,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemText,
    ComboboxList,
    ComboboxPortal,
    ComboboxPositioner,
    ComboboxRoot,
  } from "../index.js";

  let {
    onCompute,
    entries,
    showIndex = false,
  }: {
    onCompute: (name: string) => void;
    entries: ReadonlyArray<{ value: string; label: string }>;
    showIndex?: boolean;
  } = $props();

  // One probe object per option, so the snippet does not make a new one every time it runs.
  const probes: Record<string, object> = {};
  const probe = (name: string) => {
    probes[name] ??= {
      get "data-probe"() {
        onCompute(name);
        return undefined;
      },
    };
    return probes[name];
  };
</script>

<ComboboxRoot id="fruit" items={entries} autoHighlight={false}>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          {#snippet item(entry, index)}
            <ComboboxItem
              value={entry.value}
              data-index={showIndex ? index : undefined}
              {...probe(entry.value)}
            >
              <ComboboxItemText>{entry.label}</ComboboxItemText>
            </ComboboxItem>
          {/snippet}
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
</ComboboxRoot>
