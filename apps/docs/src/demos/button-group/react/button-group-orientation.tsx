import { Button, ButtonGroup } from "@kimak/ui-react";

export default function ButtonGroupOrientation() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Zoom">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        +
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        −
      </Button>
    </ButtonGroup>
  );
}
