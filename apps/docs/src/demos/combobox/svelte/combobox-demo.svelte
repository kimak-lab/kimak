<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    Field,
    FieldLabel,
  } from "@kimak/ui-svelte";

  const countries = [
    { value: "br", label: "Brazil" },
    { value: "ci", label: "Côte d'Ivoire" },
    { value: "fr", label: "France" },
    { value: "de", label: "Germany" },
    { value: "id", label: "Indonesia" },
    { value: "jp", label: "Japan" },
    { value: "nl", label: "Netherlands" },
    { value: "pt", label: "Portugal" },
    { value: "es", label: "Spain" },
    { value: "tr", label: "Türkiye" },
  ];
</script>

<Field class="w-64">
  <FieldLabel>Country</FieldLabel>
  <Combobox items={countries}>
    <ComboboxInput placeholder="Search a country…" />
    <ComboboxContent>
      <ComboboxEmpty>No country found.</ComboboxEmpty>
      <ComboboxList>
        {#snippet item(country)}
          <ComboboxItem value={country.value}>{country.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
