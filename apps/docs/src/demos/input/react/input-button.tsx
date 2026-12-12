import { Button, ButtonGroup, Input } from "@kimak/ui-react";

export default function InputButton() {
  return (
    <ButtonGroup aria-label="Newsletter" className="max-w-sm">
      <Input type="email" placeholder="Email" aria-label="Email" />
      <Button variant="outline">Subscribe</Button>
    </ButtonGroup>
  );
}
