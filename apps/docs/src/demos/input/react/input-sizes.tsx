import { Input } from "@kimak/ui-react";

export default function InputSizes() {
  return (
    <>
      <Input size="sm" placeholder="Small" aria-label="Small" className="max-w-40" />
      <Input placeholder="Medium" aria-label="Medium" className="max-w-40" />
      <Input size="lg" placeholder="Large" aria-label="Large" className="max-w-40" />
    </>
  );
}
