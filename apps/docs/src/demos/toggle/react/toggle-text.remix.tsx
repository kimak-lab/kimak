import { Toggle } from "@kimak/ui-react";
import { RiCheckboxCircleLine } from "@remixicon/react";

export default function ToggleText() {
  return (
    <Toggle>
      <RiCheckboxCircleLine aria-hidden="true" />
      Completed
    </Toggle>
  );
}
