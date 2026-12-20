<!-- An effect of another component sends events to the combobox. -->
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
  import Opener from "./opener.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<ComboboxRoot>
  <ComboboxInput aria-label="Fruit" />
  <ComboboxPortal>
    <ComboboxPositioner>
      <ComboboxContent>
        <ComboboxList aria-label="Fruits">
          <ComboboxItem value="apple"><ComboboxItemText>Apple</ComboboxItemText></ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </ComboboxPositioner>
  </ComboboxPortal>
  <Opener {onRun} />
</ComboboxRoot>
