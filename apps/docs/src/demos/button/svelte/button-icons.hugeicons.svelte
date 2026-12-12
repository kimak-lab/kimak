<script lang="ts">
  import { Button } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { ArrowRight01Icon, FloppyDiskIcon, Settings01Icon } from "@hugeicons/core-free-icons";
</script>

<Button>
  <HugeiconsIcon icon={FloppyDiskIcon} data-icon="inline-start" aria-hidden="true" />
  Save
</Button>
<Button variant="outline">
  Next
  <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" aria-hidden="true" />
</Button>
<Button size="icon" aria-label="Settings">
  <HugeiconsIcon icon={Settings01Icon} aria-hidden="true" />
</Button>
