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
    { value: "preact", label: "Preact", disabled: true },
    { value: "react", label: "React" },
    { value: "svelte", label: "Svelte" },
    { value: "vue", label: "Vue" },
  ];
</script>

<Field class="w-52">
  <FieldLabel>Disabled</FieldLabel>
  <Combobox disabled items={frameworks} defaultValue={["react"]}>
    <ComboboxInput placeholder="Search a framework…" />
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
<Field class="w-52">
  <FieldLabel>Read-only</FieldLabel>
  <Combobox readOnly items={frameworks} defaultValue={["vue"]}>
    <ComboboxInput placeholder="Search a framework…" />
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
<Field class="w-52">
  <FieldLabel>Disabled option</FieldLabel>
  <Combobox items={frameworks}>
    <ComboboxInput placeholder="Search a framework…" />
    <ComboboxContent>
      <ComboboxEmpty>No framework found.</ComboboxEmpty>
      <ComboboxList>
        {#snippet item(framework)}
          <ComboboxItem value={framework.value} disabled={framework.disabled}>
            {framework.label}
          </ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
