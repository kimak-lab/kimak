import {
  buttonAttrs,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@kimak/ui-react";

export default function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger {...buttonAttrs({ variant: "outline" })}>Open popover</PopoverTrigger>
      <PopoverContent className="w-72">
        <PopoverTitle>Dimensions</PopoverTitle>
        <PopoverDescription>Set the dimensions for the layer.</PopoverDescription>
        <div className="mt-3 flex justify-end">
          <PopoverClose {...buttonAttrs({ size: "sm" })}>Done</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}
