import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@kimak/ui-react";

export default function DropdownMenuLink() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger {...buttonAttrs({ variant: "outline" })}>Go to</DropdownMenuTrigger>
      <DropdownMenuContent className="w-40">
        <DropdownMenuItem render={<a href="#profile" />}>Profile</DropdownMenuItem>
        <DropdownMenuItem render={<a href="#billing" />}>Billing</DropdownMenuItem>
        <DropdownMenuItem render={<a href="#settings" />}>Settings</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
