import { Toggle } from "@kimak/ui-react";
import { CheckCircleIcon } from "@phosphor-icons/react";

export default function ToggleText() {
  return (
    <Toggle>
      <CheckCircleIcon aria-hidden="true" />
      Completed
    </Toggle>
  );
}
