import { Toggle } from "@kimak/ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";

export default function ToggleDemo() {
  return (
    <Toggle variant="outline" aria-label="Show details">
      <HugeiconsIcon icon={InformationCircleIcon} aria-hidden="true" />
    </Toggle>
  );
}
