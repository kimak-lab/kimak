import { Toggle } from "@kimak/ui-react";
import { CircleCheck } from "lucide-react";

export default function ToggleText() {
  return (
    <Toggle>
      <CircleCheck aria-hidden="true" />
      Completed
    </Toggle>
  );
}
