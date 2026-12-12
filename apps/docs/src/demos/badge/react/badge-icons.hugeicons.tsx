import { Badge } from "@kimak/ui-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

export default function BadgeIcons() {
  return (
    <>
      <Badge variant="secondary">
        <HugeiconsIcon icon={CheckmarkCircle02Icon} data-icon="inline-start" aria-hidden="true" />
        Verified
      </Badge>
      <Badge variant="outline">
        Trending
        <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" aria-hidden="true" />
      </Badge>
    </>
  );
}
