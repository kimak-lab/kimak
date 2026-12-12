<script lang="ts">
  import { Button } from "@kimak/ui-svelte";
  import IconChevronRight from "@tabler/icons-svelte/icons/chevron-right";
  import IconDeviceFloppy from "@tabler/icons-svelte/icons/device-floppy";
  import IconSettings from "@tabler/icons-svelte/icons/settings";
</script>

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
