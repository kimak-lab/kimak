import { Button } from "@kimak/ui-react";
import { IconChevronRight, IconDeviceFloppy, IconSettings } from "@tabler/icons-react";

export default function ButtonIcons() {
  return (
    <>
      <Button>
        <IconDeviceFloppy data-icon="inline-start" aria-hidden="true" />
        Save
      </Button>
      <Button variant="outline">
        Next
        <IconChevronRight data-icon="inline-end" aria-hidden="true" />
      </Button>
      <Button size="icon" aria-label="Settings">
        <IconSettings aria-hidden="true" />
      </Button>
    </>
  );
}
