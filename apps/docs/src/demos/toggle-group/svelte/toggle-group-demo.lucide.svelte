<script lang="ts">
  import { ToggleGroup, ToggleGroupItem } from "@kimak/ui-svelte";
  import TextAlignStart from "@lucide/svelte/icons/text-align-start";
  import TextAlignCenter from "@lucide/svelte/icons/text-align-center";
  import TextAlignEnd from "@lucide/svelte/icons/text-align-end";
</script>

<ToggleGroup aria-label="Text alignment" variant="outline" defaultValue={["left"]}>
  <ToggleGroupItem value="left" aria-label="Align left">
    <TextAlignStart aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center">
    <TextAlignCenter aria-hidden="true" />
  </ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right">
    <TextAlignEnd aria-hidden="true" />
  </ToggleGroupItem>
</ToggleGroup>
