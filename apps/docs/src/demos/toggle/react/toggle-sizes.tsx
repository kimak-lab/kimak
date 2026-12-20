import { Toggle } from "@kimak/ui-react";

export default function ToggleSizes() {
  return (
    <>
      <Toggle variant="outline" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline" size="md">
        Medium
      </Toggle>
      <Toggle variant="outline" size="lg">
        Large
      </Toggle>
    </>
  );
}
