import { Button, Kbd } from "@kimak/ui-react";

export default function KbdButton() {
  return (
    <Button variant="outline" aria-keyshortcuts="Control+S">
      Save
      <Kbd aria-hidden="true">Ctrl+S</Kbd>
    </Button>
  );
}
