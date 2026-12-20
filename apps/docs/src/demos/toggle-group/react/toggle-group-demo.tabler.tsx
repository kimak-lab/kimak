import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";
import { IconAlignCenter, IconAlignLeft, IconAlignRight } from "@tabler/icons-react";

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <IconAlignLeft aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <IconAlignCenter aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <IconAlignRight aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
