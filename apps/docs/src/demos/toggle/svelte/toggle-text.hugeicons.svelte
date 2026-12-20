<script lang="ts">
  import { Toggle } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
</script>

<Toggle>
  <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden="true" />
  Completed
</Toggle>
