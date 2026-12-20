import { Toggle } from "@kimak/ui-react";
import { Info } from "lucide-react";

export default function ToggleDemo() {
  return (
    <Toggle variant="outline" aria-label="Show details">
      <Info aria-hidden="true" />
    </Toggle>
  );
}
