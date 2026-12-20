import { Toggle } from "@kimak/ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

export default function ToggleText() {
  return (
    <Toggle>
      <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden="true" />
      Completed
    </Toggle>
  );
}
