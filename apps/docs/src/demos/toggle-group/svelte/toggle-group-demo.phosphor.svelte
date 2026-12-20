<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";
  import TextAlignLeftIcon from "phosphor-svelte/lib/TextAlignLeftIcon";
  import TextAlignCenterIcon from "phosphor-svelte/lib/TextAlignCenterIcon";
  import TextAlignRightIcon from "phosphor-svelte/lib/TextAlignRightIcon";
</script>

<ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
  <ToggleGroupItem value="left" aria-label="Align left">
    <TextAlignLeftIcon aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center">
    <TextAlignCenterIcon aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right">
    <TextAlignRightIcon aria-hidden="true" />
  </ToggleGroupItem>
</ToggleGroup>
