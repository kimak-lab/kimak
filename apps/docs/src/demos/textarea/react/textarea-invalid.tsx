import { Textarea } from "@kimak/ui-react";

export default function TextareaInvalid() {
  return (
    <Textarea
      placeholder="Type your message here."
      aria-label="Message"
      aria-invalid
      className="max-w-sm"
    />
  );
}
