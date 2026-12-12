import { Badge } from "@kimak/ui-react";

export default function BadgeLink() {
  return (
    <>
      <Badge variant="outline" render={<a href="/docs/components/button" />}>
        Button
      </Badge>
      <Badge variant="outline" render={<a href="/docs/components/popover" />}>
        Popover
      </Badge>
    </>
  );
}
