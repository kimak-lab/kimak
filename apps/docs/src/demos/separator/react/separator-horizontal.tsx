import { Separator } from "@kimak/ui-react";

export default function SeparatorHorizontal() {
  return (
    <div className="w-full max-w-sm text-sm">
      <p>Signed in as ada@example.com</p>
      <Separator className="my-3" />
      <p>Settings</p>
      <Separator className="my-3" />
      <p>Sign out</p>
    </div>
  );
}
