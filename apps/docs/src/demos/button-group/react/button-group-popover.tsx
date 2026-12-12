import {
  Button,
  ButtonGroup,
  buttonAttrs,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@kimak/ui-react";

export default function ButtonGroupPopover() {
  return (
    <ButtonGroup aria-label="Copilot">
      <Button variant="outline">Copilot</Button>
      <Popover align="end">
        <PopoverTrigger
          {...buttonAttrs({ variant: "outline", size: "icon" })}
          aria-label="Agent tasks"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </PopoverTrigger>
        <PopoverContent className="w-72">
          <PopoverTitle>Agent tasks</PopoverTitle>
          <PopoverDescription>Describe your task in natural language.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </ButtonGroup>
  );
}
