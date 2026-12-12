import { Button } from "@kimak/ui-react";
import { ChevronRight, Save, Settings } from "lucide-react";

export default function ButtonIcons() {
  return (
    <>
      <Button>
        <Save data-icon="inline-start" aria-hidden="true" />
        Save
      </Button>
      <Button variant="outline">
        Next
        <ChevronRight data-icon="inline-end" aria-hidden="true" />
      </Button>
      <Button size="icon" aria-label="Settings">
        <Settings aria-hidden="true" />
      </Button>
    </>
  );
}
