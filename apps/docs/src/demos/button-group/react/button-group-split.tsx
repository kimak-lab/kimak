import { Button, ButtonGroup, ButtonGroupSeparator } from "@kimak/ui-react";

export default function ButtonGroupSplit() {
  return (
    <ButtonGroup aria-label="Merge">
      <Button>Merge</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="More merge options">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </Button>
    </ButtonGroup>
  );
}
