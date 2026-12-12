import { Button } from "@kimak/ui-react";
import { CaretRightIcon, FloppyDiskIcon, GearIcon } from "@phosphor-icons/react";

export default function ButtonIcons() {
  return (
    <>
      <Button>
        <FloppyDiskIcon data-icon="inline-start" aria-hidden="true" />
        Save
      </Button>
      <Button variant="outline">
        Next
        <CaretRightIcon data-icon="inline-end" aria-hidden="true" />
      </Button>
      <Button size="icon" aria-label="Settings">
        <GearIcon aria-hidden="true" />
      </Button>
    </>
  );
}
