import { Badge } from "@kimak/ui-react";
import { IconArrowUpRight, IconCircleCheck } from "@tabler/icons-react";

export default function BadgeIcons() {
  return (
    <>
      <Badge variant="secondary">
        <IconCircleCheck data-icon="inline-start" aria-hidden="true" />
        Verified
      </Badge>
      <Badge variant="outline">
        Trending
        <IconArrowUpRight data-icon="inline-end" aria-hidden="true" />
      </Badge>
    </>
  );
}
