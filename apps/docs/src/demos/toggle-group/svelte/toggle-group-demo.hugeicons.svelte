<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import {
    TextAlignCenterIcon,
    TextAlignLeftIcon,
    TextAlignRightIcon,
  } from "@hugeicons/core-free-icons";
</script>

<ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
  <ToggleGroupItem value="left" aria-label="Align left">
    <HugeiconsIcon icon={TextAlignLeftIcon} aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center">
    <HugeiconsIcon icon={TextAlignCenterIcon} aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right">
    <HugeiconsIcon icon={TextAlignRightIcon} aria-hidden="true" />
  </ToggleGroupItem>
</ToggleGroup>
