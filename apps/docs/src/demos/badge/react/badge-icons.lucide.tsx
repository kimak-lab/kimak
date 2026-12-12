import { Badge } from "@kimak/ui-react";
import { ArrowUpRight, CircleCheck } from "lucide-react";

export default function BadgeIcons() {
  return (
    <>
      <Badge variant="secondary">
        <CircleCheck data-icon="inline-start" aria-hidden="true" />
        Verified
      </Badge>
      <Badge variant="outline">
        Trending
        <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
      </Badge>
    </>
  );
}
