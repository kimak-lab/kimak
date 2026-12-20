import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";
import { TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon } from "@phosphor-icons/react";

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <TextAlignLeftIcon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <TextAlignCenterIcon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <TextAlignRightIcon aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
