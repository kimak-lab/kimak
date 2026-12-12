<script lang="ts">
  import { Badge } from "@kimak/ui-svelte";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import CircleCheck from "@lucide/svelte/icons/circle-check";
</script>

<Badge variant="secondary">
  <CircleCheck data-icon="inline-start" aria-hidden="true" />
  Verified
</Badge>
<Badge variant="outline">
  Trending
  <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
</Badge>
