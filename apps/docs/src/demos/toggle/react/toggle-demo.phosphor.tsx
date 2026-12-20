import { Toggle } from "@kimak/ui-react";
import { InfoIcon } from "@phosphor-icons/react";

export default function ToggleDemo() {
  return (
    <Toggle variant="outline" aria-label="Show details">
      <InfoIcon aria-hidden="true" />
    </Toggle>
  );
}
