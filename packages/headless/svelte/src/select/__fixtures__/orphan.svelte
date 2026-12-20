<!-- One part, rendered with no `SelectRoot` above it. -->
<script lang="ts">
  import {
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectPositioner,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
  } from "../index.js";

  let { part }: { part: string } = $props();
</script>

{#if part === "SelectTrigger"}
  <SelectTrigger aria-label="Fruit" />
{:else if part === "SelectValue"}
  <SelectValue />
{:else if part === "SelectPositioner"}
  <SelectPositioner />
{:else if part === "SelectContent"}
  <SelectContent />
{:else if part === "SelectItem"}
  <SelectItem value="apple" />
{:else if part === "SelectGroup"}
  <SelectGroup />
{:else if part === "SelectLabel"}
  <SelectLabel>Group</SelectLabel>
{:else if part === "SelectSeparator"}
  <SelectSeparator />
{/if}
