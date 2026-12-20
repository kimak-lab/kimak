"use client";

import { useEffect, useState } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Field,
  FieldLabel,
} from "@kimak/ui-react";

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

const noCities: City[] = [];

export default function ComboboxAsync() {
  const [query, setQuery] = useState("");
  // `null` while the server has not answered yet.
  const [results, setResults] = useState<City[] | null>([]);

  useEffect(() => {
    if (query.trim() === "") return;
    const controller = new AbortController();
    searchCities(query, controller.signal).then(setResults, () => {});
    return () => controller.abort();
  }, [query]);

  function handleInputValueChange(text: string) {
    setQuery(text);
    setResults(text.trim() === "" ? [] : null);
  }

  return (
    <Field className="w-64">
      <FieldLabel>City</FieldLabel>
      <Combobox items={results ?? noCities} onInputValueChange={handleInputValueChange}>
        <ComboboxInput placeholder="Search a city…" />
        <ComboboxContent>
          <ComboboxEmpty>
            {results === null
              ? "Searching…"
              : query.trim() === ""
                ? "Type to search."
                : "No city found."}
          </ComboboxEmpty>
          <ComboboxList filter={null}>
            {(city) => <ComboboxItem value={city.value}>{city.label}</ComboboxItem>}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
