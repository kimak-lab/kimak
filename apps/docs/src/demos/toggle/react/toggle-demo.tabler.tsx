import { Toggle } from "@kimak/ui-react";
import { IconInfoCircle } from "@tabler/icons-react";

export default function ToggleDemo() {
  return (
    <Toggle variant="outline" aria-label="Show details">
      <IconInfoCircle aria-hidden="true" />
    </Toggle>
  );
}
