<script lang="ts">
  import { Badge } from "@kimak/ui-svelte";
  import ArrowUpRightIcon from "phosphor-svelte/lib/ArrowUpRightIcon";
  import CheckCircleIcon from "phosphor-svelte/lib/CheckCircleIcon";
</script>

<Badge variant="secondary">
  <CheckCircleIcon data-icon="inline-start" aria-hidden="true" />
  Verified
</Badge>
<Badge variant="outline">
  Trending
  <ArrowUpRightIcon data-icon="inline-end" aria-hidden="true" />
</Badge>
