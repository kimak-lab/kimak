<script lang="ts">
  import { Button } from "@kimak/ui-svelte";
  import CaretRightIcon from "phosphor-svelte/lib/CaretRightIcon";
  import FloppyDiskIcon from "phosphor-svelte/lib/FloppyDiskIcon";
  import GearIcon from "phosphor-svelte/lib/GearIcon";
</script>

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
