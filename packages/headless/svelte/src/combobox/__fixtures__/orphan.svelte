<!-- One part, rendered with no `ComboboxRoot` above it. -->
<script lang="ts">
  import {
    ComboboxClear,
    ComboboxContent,
    ComboboxControl,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxList,
    ComboboxPositioner,
    ComboboxSeparator,
    ComboboxTrigger,
  } from "../index.js";

  let { part }: { part: string } = $props();
</script>

{#if part === "ComboboxControl"}
  <ComboboxControl />
{:else if part === "ComboboxInput"}
  <ComboboxInput aria-label="Fruit" />
{:else if part === "ComboboxTrigger"}
  <ComboboxTrigger aria-label="Open" />
{:else if part === "ComboboxClear"}
  <ComboboxClear aria-label="Clear" />
{:else if part === "ComboboxPositioner"}
  <ComboboxPositioner />
{:else if part === "ComboboxContent"}
  <ComboboxContent />
{:else if part === "ComboboxList"}
  <ComboboxList />
{:else if part === "ComboboxItem"}
  <ComboboxItem value="apple" />
{:else if part === "ComboboxEmpty"}
  <ComboboxEmpty />
{:else if part === "ComboboxGroup"}
  <ComboboxGroup />
{:else if part === "ComboboxLabel"}
  <ComboboxLabel>Group</ComboboxLabel>
{:else if part === "ComboboxSeparator"}
  <ComboboxSeparator />
{/if}
