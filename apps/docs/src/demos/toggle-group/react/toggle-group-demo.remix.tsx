import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";
import { RiAlignCenter, RiAlignLeft, RiAlignRight } from "@remixicon/react";

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <RiAlignLeft aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <RiAlignCenter aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <RiAlignRight aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
