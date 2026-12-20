import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";

export default function ToggleGroupMultiple() {
  return (
    <ToggleGroup aria-label="Text formatting" variant="outline" multiple defaultValue={["bold"]}>
      <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
      <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
    </ToggleGroup>
  );
}
