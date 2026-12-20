<script lang="ts">
  import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@kimak/ui-svelte";

  let country = $state("");
  let touched = $state(false);
  const invalid = $derived(touched && country === "");
</script>

<Field {invalid} required class="w-64">
  <FieldLabel>Country</FieldLabel>
  <Select
    bind:value={country}
    onOpenChange={(open) => {
      if (!open) touched = true;
    }}
  >
    <SelectTrigger>
      <SelectValue placeholder="Select a country" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="id">Indonesia</SelectItem>
      <SelectItem value="jp">Japan</SelectItem>
      <SelectItem value="nl">Netherlands</SelectItem>
    </SelectContent>
  </Select>
  <FieldDescription>Used to calculate shipping.</FieldDescription>
  <FieldError>Choose the country you ship to.</FieldError>
</Field>
