import { Separator } from "@kimak/ui-react";

export default function SeparatorVertical() {
  return (
    <div className="flex h-5 items-center gap-4 text-sm">
      <span>Draft</span>
      <Separator orientation="vertical" />
      <span>Edited 2 minutes ago</span>
      <Separator orientation="vertical" />
      <span>3 comments</span>
    </div>
  );
}
