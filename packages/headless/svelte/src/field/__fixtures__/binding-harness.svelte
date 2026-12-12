<script lang="ts">
  import type { Direction } from "@kimak/core";
  import { untrack } from "svelte";
  import { FieldLabel, FieldRoot } from "../index.js";
  import FakeControl from "./fake-control.svelte";

  let { dir, invalid, onCompute }: { dir: Direction; invalid: boolean; onCompute: () => void } =
    $props();

  // Read once, so the control's props stay constant and only the field's changes reach it (the
  // test renderer invalidates every prop on each rerender).
  const handleCompute = untrack(() => onCompute);
</script>

<FieldRoot {dir} {invalid}>
  <FieldLabel>Accept terms</FieldLabel>
  <FakeControl onCompute={handleCompute} />
</FieldRoot>
