import { Separator } from "@kimak/ui-react";

export default function SeparatorSections() {
  return (
    <div className="w-full max-w-sm space-y-4 text-sm">
      <div>
        <p className="font-medium">Profile</p>
        <p className="text-muted-foreground">Your name, photo, and bio.</p>
      </div>
      <Separator decorative={false} />
      <div>
        <p className="font-medium">Notifications</p>
        <p className="text-muted-foreground">Email and push alerts.</p>
      </div>
    </div>
  );
}
