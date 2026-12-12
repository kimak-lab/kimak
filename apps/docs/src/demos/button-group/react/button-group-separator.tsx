import { Button, ButtonGroup, ButtonGroupSeparator } from "@kimak/ui-react";

export default function ButtonGroupWithSeparator() {
  return (
    <ButtonGroup aria-label="Clipboard">
      <Button variant="secondary" size="sm">
        Copy
      </Button>
      <ButtonGroupSeparator />
      <Button variant="secondary" size="sm">
        Paste
      </Button>
    </ButtonGroup>
  );
}
