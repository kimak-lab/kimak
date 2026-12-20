import { Toggle } from "@kimak/ui-react";
import { RiInformationLine } from "@remixicon/react";

export default function ToggleDemo() {
  return (
    <Toggle variant="outline" aria-label="Show details">
      <RiInformationLine aria-hidden="true" />
    </Toggle>
  );
}
