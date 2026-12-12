import { Badge } from "@kimak/ui-react";
import { RiArrowRightUpLine, RiCheckboxCircleLine } from "@remixicon/react";

export default function BadgeIcons() {
  return (
    <>
      <Badge variant="secondary">
        <RiCheckboxCircleLine data-icon="inline-start" aria-hidden="true" />
        Verified
      </Badge>
      <Badge variant="outline">
        Trending
        <RiArrowRightUpLine data-icon="inline-end" aria-hidden="true" />
      </Badge>
    </>
  );
}
