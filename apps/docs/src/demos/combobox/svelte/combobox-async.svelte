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

  interface City {
    value: string;
    label: string;
  }

  const cities: City[] = [
    { value: "amsterdam", label: "Amsterdam" },
    { value: "antwerp", label: "Antwerp" },
    { value: "athens", label: "Athens" },
    { value: "berlin", label: "Berlin" },
    { value: "bern", label: "Bern" },
    { value: "brussels", label: "Brussels" },
    { value: "budapest", label: "Budapest" },
    { value: "copenhagen", label: "Copenhagen" },
    { value: "dublin", label: "Dublin" },
    { value: "lisbon", label: "Lisbon" },
    { value: "madrid", label: "Madrid" },
    { value: "paris", label: "Paris" },
    { value: "prague", label: "Prague" },
    { value: "rome", label: "Rome" },
    { value: "vienna", label: "Vienna" },
  ];

  // A fake server: it answers after 400 ms, and gives up when `signal` aborts.
  function searchCities(query: string, signal: AbortSignal): Promise<City[]> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        resolve(cities.filter((city) => city.label.toLowerCase().includes(query.toLowerCase())));
      }, 400);
      signal.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(signal.reason);
      });
    });
  }

  let query = $state("");
  let results = $state.raw<City[]>([]);
  let loading = $state(false);

  $effect(() => {
    results = [];
    if (query.trim() === "") {
      loading = false;
      return;
    }
    loading = true;
    const controller = new AbortController();
    searchCities(query, controller.signal).then(
      (found) => {
        results = found;
        loading = false;
      },
      () => {},
    );
    return () => controller.abort();
  });
</script>

<Field class="w-64">
  <FieldLabel>City</FieldLabel>
  <Combobox bind:inputValue={query} items={results}>
    <ComboboxInput placeholder="Search a city…" />
    <ComboboxContent>
      <ComboboxEmpty>
        {loading ? "Searching…" : query.trim() === "" ? "Type to search." : "No city found."}
      </ComboboxEmpty>
      <ComboboxList filter={null}>
        {#snippet item(city)}
          <ComboboxItem value={city.value}>{city.label}</ComboboxItem>
        {/snippet}
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</Field>
