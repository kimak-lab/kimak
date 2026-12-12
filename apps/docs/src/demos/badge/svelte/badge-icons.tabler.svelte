<script lang="ts">
  import { Badge } from "@kimak/ui-svelte";
  import IconArrowUpRight from "@tabler/icons-svelte/icons/arrow-up-right";
  import IconCircleCheck from "@tabler/icons-svelte/icons/circle-check";
</script>

<Badge variant="secondary">
  <IconCircleCheck data-icon="inline-start" aria-hidden="true" />
  Verified
</Badge>
<Badge variant="outline">
  Trending
  <IconArrowUpRight data-icon="inline-end" aria-hidden="true" />
</Badge>
