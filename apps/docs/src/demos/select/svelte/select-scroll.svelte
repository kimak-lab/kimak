<script lang="ts">
  import {
    Field,
    FieldLabel,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@kimak/ui-svelte";

  const years = Array.from({ length: 80 }, (_, index) => String(2025 - index));
</script>

<Field class="w-40">
  <FieldLabel>Year of birth</FieldLabel>
  <Select defaultValue="1990">
    <SelectTrigger>
      <SelectValue placeholder="Select a year" />
    </SelectTrigger>
    <SelectContent>
      {#each years as year (year)}
        <SelectItem value={year}>{year}</SelectItem>
      {/each}
    </SelectContent>
  </Select>
</Field>
