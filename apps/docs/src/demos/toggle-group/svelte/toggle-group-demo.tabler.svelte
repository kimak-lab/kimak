<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";
  import IconAlignLeft from "@tabler/icons-svelte/icons/align-left";
  import IconAlignCenter from "@tabler/icons-svelte/icons/align-center";
  import IconAlignRight from "@tabler/icons-svelte/icons/align-right";
</script>

<ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
  <ToggleGroupItem value="left" aria-label="Align left">
    <IconAlignLeft aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center">
    <IconAlignCenter aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right">
    <IconAlignRight aria-hidden="true" />
  </ToggleGroupItem>
</ToggleGroup>
