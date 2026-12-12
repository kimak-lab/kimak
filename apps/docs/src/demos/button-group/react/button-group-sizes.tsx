import { Button, ButtonGroup } from "@kimak/ui-react";

export default function ButtonGroupSizes() {
  return (
    <>
      <ButtonGroup aria-label="Small">
        <Button variant="outline" size="sm">
          Small
        </Button>
        <Button variant="outline" size="sm">
          Button
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Medium">
        <Button variant="outline">Medium</Button>
        <Button variant="outline">Button</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Large">
        <Button variant="outline" size="lg">
          Large
        </Button>
        <Button variant="outline" size="lg">
          Button
        </Button>
      </ButtonGroup>
    </>
  );
}
