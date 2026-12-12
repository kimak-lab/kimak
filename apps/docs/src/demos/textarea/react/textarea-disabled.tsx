import { Textarea } from "@kimak/ui-react";

export default function TextareaDisabled() {
  return (
    <Textarea
      disabled
      placeholder="Type your message here."
      aria-label="Message"
      className="max-w-sm"
    />
  );
}
