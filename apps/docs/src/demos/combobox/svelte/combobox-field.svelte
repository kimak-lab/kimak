<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    Field,
    FieldDescription,
    FieldError,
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

  let value = $state<string[]>([]);
  let touched = $state(false);
  const invalid = $derived(touched && value.length === 0);
</script>

<Field {invalid} required class="w-64">
  <FieldLabel>Country</FieldLabel>
  <Combobox
    bind:value
    items={countries}
    onOpenChange={(open) => {
      if (!open) touched = true;
    }}
  >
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
  <FieldDescription>Used to calculate shipping.</FieldDescription>
  <FieldError>Choose the country you ship to.</FieldError>
</Field>
