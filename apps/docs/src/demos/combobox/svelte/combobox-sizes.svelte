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

  const frameworks = [
    { value: "angular", label: "Angular" },
    { value: "astro", label: "Astro" },
    { value: "react", label: "React" },
    { value: "svelte", label: "Svelte" },
    { value: "vue", label: "Vue" },
  ];
</script>

<Field class="w-44">
  <FieldLabel>Small</FieldLabel>
  <Combobox items={frameworks}>
    <ComboboxInput size="sm" placeholder="Search…" />
    <ComboboxContent>
      <ComboboxEmpty>No framework found.</ComboboxEmpty>
      <ComboboxList>
        {#snippet item(framework)}
          <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
<Field class="w-44">
  <FieldLabel>Medium</FieldLabel>
  <Combobox items={frameworks}>
    <ComboboxInput placeholder="Search…" />
    <ComboboxContent>
      <ComboboxEmpty>No framework found.</ComboboxEmpty>
      <ComboboxList>
        {#snippet item(framework)}
          <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
