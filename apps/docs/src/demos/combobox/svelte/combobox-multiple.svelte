<script lang="ts">
  import {
    Badge,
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

  let value = $state(["react", "svelte"]);
  const chosen = $derived(frameworks.filter((framework) => value.includes(framework.value)));
</script>

<Field class="w-72">
  <FieldLabel>Frameworks</FieldLabel>
  <Combobox bind:value multiple items={frameworks}>
    <ComboboxInput placeholder="Add a framework…" />
    <ComboboxContent>
      <ComboboxEmpty>No framework found.</ComboboxEmpty>
      <ComboboxList>
        {#snippet item(framework)}
          <ComboboxItem value={framework.value}>{framework.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
  <div class="flex flex-wrap gap-1">
    {#each chosen as framework (framework.value)}
      <Badge
        as="button"
        type="button"
        variant="outline"
        aria-label="Remove {framework.label}"
        onclick={() => (value = value.filter((entry) => entry !== framework.value))}
      >
        {framework.label}
        <span aria-hidden="true">×</span>
      </Badge>
    {/each}
  </div>
</Field>
