<script lang="ts">
  import { Button } from "@kimak/ui-svelte";
  import RiArrowRightSLine from "svelte-remixicon/RiArrowRightSLine.svelte";
  import RiSaveLine from "svelte-remixicon/RiSaveLine.svelte";
  import RiSettings3Line from "svelte-remixicon/RiSettings3Line.svelte";
</script>

<Button>
  <RiSaveLine data-icon="inline-start" aria-hidden="true" />
  Save
</Button>
<Button variant="outline">
  Next
  <RiArrowRightSLine data-icon="inline-end" aria-hidden="true" />
</Button>
<Button size="icon" aria-label="Settings">
  <RiSettings3Line aria-hidden="true" />
</Button>
