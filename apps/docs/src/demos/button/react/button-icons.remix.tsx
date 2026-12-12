import { Button } from "@kimak/ui-react";
import { RiArrowRightSLine, RiSaveLine, RiSettings3Line } from "@remixicon/react";

export default function ButtonIcons() {
  return (
    <>
      <Button>
        <RiSaveLine data-icon="inline-start" aria-hidden="true" />
        Save
      </Button>
      <Button variant="outline">
        Next
        <RiArrowRightSLine data-icon="inline-end" aria-hidden="true" />
      </Button>
      <Button size="icon" aria-label="Settings">
        <RiSettings3Line aria-hidden="true" />
      </Button>
    </>
  );
}
