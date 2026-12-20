<!-- An effect of another component sends events to the select. -->
<script lang="ts">
  import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectPositioner,
    SelectRoot,
    SelectTrigger,
  } from "../index.js";
  import Opener from "./opener.svelte";

  let { onRun }: { onRun: () => void } = $props();
</script>

<SelectRoot>
  <SelectTrigger aria-label="Fruit" />
  <SelectPortal>
    <SelectPositioner>
      <SelectContent aria-label="Fruit">
        <SelectItem value="apple"><SelectItemText>Apple</SelectItemText></SelectItem>
      </SelectContent>
    </SelectPositioner>
  </SelectPortal>
  <Opener {onRun} />
</SelectRoot>
