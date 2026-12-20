import { useSyncExternalStore } from "react";
import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-react";
import {
  FRAMEWORKS,
  frameworkLabels,
  getFramework,
  getServerFramework,
  isFramework,
  setFramework,
  subscribeFramework,
} from "../lib/framework";

/**
 * The React / Vue / Svelte toggle in a code toolbar: a Kimak Toggle Group that always keeps one
 * item pressed. Every toggle on the page and the sidebar picker share one store (lib/framework).
 *
 * The server renders the default framework pressed. The boot script in BaseLayout presses the
 * stored one (`data-set-framework`) before paint, so the items suppress the hydration warning
 * for that difference; the store's first client render then brings React in line.
 */
export function FrameworkToggle() {
  const current = useSyncExternalStore(subscribeFramework, getFramework, getServerFramework);

  return (
    <ToggleGroup
      aria-label="Framework"
      variant="outline"
      size="sm"
      value={[current]}
      onValueChange={(next) => {
        // Pressing the pressed item asks for an empty value; one framework always stays on.
        const [framework] = next;
        if (isFramework(framework)) setFramework(framework);
      }}
    >
      {FRAMEWORKS.map((framework) => (
        <ToggleGroupItem
          key={framework}
          value={framework}
          data-set-framework={framework}
          suppressHydrationWarning
        >
          {frameworkLabels[framework]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
