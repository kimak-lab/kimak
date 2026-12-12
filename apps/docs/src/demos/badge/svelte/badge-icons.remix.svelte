<script lang="ts">
  import { Badge } from "@kimak/ui-svelte";
  import RiArrowRightUpLine from "svelte-remixicon/RiArrowRightUpLine.svelte";
  import RiCheckboxCircleLine from "svelte-remixicon/RiCheckboxCircleLine.svelte";
</script>

<Badge variant="secondary">
  <RiCheckboxCircleLine data-icon="inline-start" aria-hidden="true" />
  Verified
</Badge>
<Badge variant="outline">
  Trending
  <RiArrowRightUpLine data-icon="inline-end" aria-hidden="true" />
</Badge>
