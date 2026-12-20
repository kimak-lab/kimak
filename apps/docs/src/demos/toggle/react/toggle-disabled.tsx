import { Toggle } from "@kimak/ui-react";

export default function ToggleDisabled() {
  return (
    <>
      <Toggle variant="outline" disabled>
        Off
      </Toggle>
      <Toggle variant="outline" disabled defaultPressed>
        On
      </Toggle>
    </>
  );
}
