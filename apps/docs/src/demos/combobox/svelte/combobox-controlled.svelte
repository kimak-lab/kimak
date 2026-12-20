<script lang="ts">
  import {
    Button,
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
    { value: "preact", label: "Preact" },
    { value: "qwik", label: "Qwik" },
    { value: "react", label: "React" },
    { value: "solid", label: "Solid" },
    { value: "svelte", label: "Svelte" },
    { value: "vue", label: "Vue" },
  ];

  let value = $state(["vue"]);
  let inputValue = $state("Vue");
</script>

<Field class="w-56">
  <FieldLabel>Framework</FieldLabel>
  <Combobox bind:value bind:inputValue items={frameworks}>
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
<Button variant="outline" onPress={() => (value = ["solid"])}>Set to Solid</Button>
<Button variant="ghost" onPress={() => (value = [])}>Clear</Button>
<p class="text-sm text-muted-foreground">
  Value: {JSON.stringify(value)}, text: {JSON.stringify(inputValue)}
</p>
