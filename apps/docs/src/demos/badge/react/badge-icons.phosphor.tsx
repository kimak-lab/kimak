import { Badge } from "@kimak/ui-react";
import { ArrowUpRightIcon, CheckCircleIcon } from "@phosphor-icons/react";

export default function BadgeIcons() {
  return (
    <>
      <Badge variant="secondary">
        <CheckCircleIcon data-icon="inline-start" aria-hidden="true" />
        Verified
      </Badge>
      <Badge variant="outline">
        Trending
        <ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
      </Badge>
    </>
  );
}
