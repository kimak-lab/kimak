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

  let submitted = $state("");

  function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submitted = JSON.stringify(Object.fromEntries(data));
  }
</script>

<form class="grid w-64 gap-4" onsubmit={handleSubmit} onreset={() => (submitted = "")}>
  <Field>
    <FieldLabel>Framework</FieldLabel>
    <Combobox name="framework" required items={frameworks}>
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
  <div class="flex gap-2">
    <Button type="submit">Submit</Button>
    <Button type="reset" variant="outline">Reset</Button>
  </div>
  {#if submitted}
    <output class="text-sm text-muted-foreground">{submitted}</output>
  {/if}
</form>
