<script lang="ts">
  import { Button } from "@kimak/ui-svelte";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import Save from "@lucide/svelte/icons/save";
  import Settings from "@lucide/svelte/icons/settings";
</script>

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
