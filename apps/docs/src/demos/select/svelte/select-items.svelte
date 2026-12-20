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

  const countries = [
    { value: "id", label: "Indonesia" },
    { value: "jp", label: "Japan" },
    { value: "nl", label: "Netherlands" },
  ];
</script>

<Field class="w-48">
  <FieldLabel>With items</FieldLabel>
  <Select defaultValue="nl" items={countries}>
    <SelectTrigger>
      <SelectValue placeholder="Pick a country" />
    </SelectTrigger>
    <SelectContent>
      {#each countries as country (country.value)}
        <SelectItem value={country.value}>{country.label}</SelectItem>
      {/each}
    </SelectContent>
  </Select>
</Field>
<Field class="w-48">
  <FieldLabel>Without items</FieldLabel>
  <Select defaultValue="nl">
    <SelectTrigger>
      <SelectValue placeholder="Pick a country" />
    </SelectTrigger>
    <SelectContent>
      {#each countries as country (country.value)}
        <SelectItem value={country.value}>{country.label}</SelectItem>
      {/each}
    </SelectContent>
  </Select>
</Field>
