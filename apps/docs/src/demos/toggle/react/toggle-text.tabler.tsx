import { Toggle } from "@kimak/ui-react";
import { IconCircleCheck } from "@tabler/icons-react";

export default function ToggleText() {
  return (
    <Toggle>
      <IconCircleCheck aria-hidden="true" />
      Completed
    </Toggle>
  );
}
