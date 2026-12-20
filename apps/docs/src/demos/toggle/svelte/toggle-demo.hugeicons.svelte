<script lang="ts">
  import { Toggle } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { InformationCircleIcon } from "@hugeicons/core-free-icons";
</script>

<Toggle variant="outline" aria-label="Show details">
  <HugeiconsIcon icon={InformationCircleIcon} aria-hidden="true" />
</Toggle>
