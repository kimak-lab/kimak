import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";

export default function ToggleGroupVariantsSizes() {
  return (
    <>
      <ToggleGroup aria-label="Default" variant="default" defaultValue={["day"]}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Outline" variant="outline" defaultValue={["day"]}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Small" variant="outline" size="sm" defaultValue={["day"]}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Large" variant="outline" size="lg" defaultValue={["day"]}>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="week">Week</ToggleGroupItem>
      </ToggleGroup>
    </>
  );
}
