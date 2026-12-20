import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kimak/ui-react";

const placements = [
  { label: "Top", side: "top", align: "center" },
  { label: "Right", side: "right", align: "start" },
  { label: "Bottom end", side: "bottom", align: "end" },
  { label: "Left", side: "left", align: "start" },
] as const;

export default function DropdownMenuAlign() {
  return (
    <>
      {placements.map(({ label, side, align }) => (
        <DropdownMenu key={label} side={side} align={align}>
          <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>
            {label}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-32">
            <DropdownMenuItem>Copy</DropdownMenuItem>
            <DropdownMenuItem>Paste</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </>
  );
}
