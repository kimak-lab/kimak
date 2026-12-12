import { NativeSelect } from "@kimak/ui-react";

export default function NativeSelectInvalid() {
  return (
    <NativeSelect aria-label="Role" aria-invalid defaultValue="">
      <option value="">Select a role</option>
      <option value="admin">Admin</option>
      <option value="member">Member</option>
    </NativeSelect>
  );
}
