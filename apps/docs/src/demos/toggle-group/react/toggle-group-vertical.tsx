import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";

export default function ToggleGroupVertical() {
  return (
    <ToggleGroup
      aria-label="Vertical alignment"
      variant="outline"
      orientation="vertical"
      defaultValue={["middle"]}
    >
      <ToggleGroupItem value="top">Top</ToggleGroupItem>
      <ToggleGroupItem value="middle">Middle</ToggleGroupItem>
      <ToggleGroupItem value="bottom">Bottom</ToggleGroupItem>
    </ToggleGroup>
  );
}
