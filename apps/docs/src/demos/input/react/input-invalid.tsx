import { Input } from "@kimak/ui-react";

export default function InputInvalid() {
  return (
    <Input
      type="email"
      defaultValue="ada.example.com"
      aria-label="Email"
      aria-invalid
      className="max-w-sm"
    />
  );
}
