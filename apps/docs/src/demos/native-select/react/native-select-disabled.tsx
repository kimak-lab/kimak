import { NativeSelect } from "@kimak/ui-react";

export default function NativeSelectDisabled() {
  return (
    <NativeSelect aria-label="Plan" disabled>
      <option>Free</option>
    </NativeSelect>
  );
}
