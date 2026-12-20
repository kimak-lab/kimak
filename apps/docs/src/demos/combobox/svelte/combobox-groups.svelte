<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxLabel,
    ComboboxList,
    ComboboxSeparator,
    Field,
    FieldLabel,
    useComboboxItems,
  } from "@kimak/ui-svelte";

  const groups = [
    {
      label: "Africa",
      items: [
        { value: "ci", label: "Côte d'Ivoire" },
        { value: "ke", label: "Kenya" },
        { value: "ma", label: "Morocco" },
      ],
    },
    {
      label: "Asia",
      items: [
        { value: "id", label: "Indonesia" },
        { value: "jp", label: "Japan" },
        { value: "tr", label: "Türkiye" },
      ],
    },
    {
      label: "Europe",
      items: [
        { value: "fr", label: "France" },
        { value: "nl", label: "Netherlands" },
        { value: "pt", label: "Portugal" },
      ],
    },
  ];

  const countries = groups.flatMap((group) => group.items);
</script>

<Field class="w-64">
  <FieldLabel>Country</FieldLabel>
  <Combobox items={countries}>
    <ComboboxInput placeholder="Search a country…" />
    <ComboboxContent>
      <ComboboxEmpty>No country found.</ComboboxEmpty>
      <ComboboxList>
        {@const getVisible = useComboboxItems()}
        {@const visible = new Set(getVisible().map((country) => country.value))}
        {@const matching = groups
          .map((group) => ({ ...group, items: group.items.filter((c) => visible.has(c.value)) }))
          .filter((group) => group.items.length > 0)}
        {#each matching as group, index (group.label)}
          {#if index > 0}
            <ComboboxSeparator />
          {/if}
          <ComboboxGroup>
            <ComboboxLabel>{group.label}</ComboboxLabel>
            {#each group.items as country (country.value)}
              <ComboboxItem value={country.value}>{country.label}</ComboboxItem>
            {/each}
          </ComboboxGroup>
        {/each}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
