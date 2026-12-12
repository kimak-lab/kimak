import { Badge, Button } from "@kimak/ui-react";

export default function BadgeCount() {
  return (
    <Button variant="outline">
      Inbox{" "}
      <Badge>
        12<span className="sr-only"> unread</span>
      </Badge>
    </Button>
  );
}
