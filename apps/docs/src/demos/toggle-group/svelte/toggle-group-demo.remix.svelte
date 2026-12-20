<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";
  import RiAlignLeft from "svelte-remixicon/RiAlignLeft.svelte";
  import RiAlignCenter from "svelte-remixicon/RiAlignCenter.svelte";
  import RiAlignRight from "svelte-remixicon/RiAlignRight.svelte";
</script>

<ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
  <ToggleGroupItem value="left" aria-label="Align left">
    <RiAlignLeft aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center">
    <RiAlignCenter aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right">
    <RiAlignRight aria-hidden="true" />
  </ToggleGroupItem>
</ToggleGroup>
