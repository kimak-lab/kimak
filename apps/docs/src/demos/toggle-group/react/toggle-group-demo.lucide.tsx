import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";
import { TextAlignCenter, TextAlignEnd, TextAlignStart } from "lucide-react";

export default function ToggleGroupDemo() {
  return (
    <ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <TextAlignStart aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <TextAlignCenter aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <TextAlignEnd aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
