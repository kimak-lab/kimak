<script lang="ts">
  import { Badge } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { ArrowUpRight01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
</script>

<Badge variant="secondary">
  <HugeiconsIcon icon={CheckmarkCircle02Icon} data-icon="inline-start" aria-hidden="true" />
  Verified
</Badge>
<Badge variant="outline">
  Trending
  <HugeiconsIcon icon={ArrowUpRight01Icon} data-icon="inline-end" aria-hidden="true" />
</Badge>
