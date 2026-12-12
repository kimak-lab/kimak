import { NativeSelect } from "@kimak/ui-react";

export default function NativeSelectDemo() {
  return (
    <NativeSelect aria-label="Status" defaultValue="">
      <option value="" disabled>
        Select a status
      </option>
      <option value="todo">Todo</option>
      <option value="in-progress">In progress</option>
      <option value="done">Done</option>
      <option value="cancelled">Cancelled</option>
    </NativeSelect>
  );
}
