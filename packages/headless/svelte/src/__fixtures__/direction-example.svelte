<script lang="ts">
  import type { Direction } from "@kimak/core";
  import { ButtonRoot } from "../button/index.js";
  import DirectionProvider from "../direction-provider.svelte";
  import { PopoverRoot, PopoverTrigger } from "../popover/index.js";

  let {
    dir = "ltr",
    buttonDir,
    popoverDir,
  }: { dir?: Direction; buttonDir?: Direction; popoverDir?: Direction } = $props();
</script>

<DirectionProvider {dir}>
  <ButtonRoot dir={buttonDir}>Save</ButtonRoot>
  <PopoverRoot dir={popoverDir}>
    <PopoverTrigger>Settings</PopoverTrigger>
  </PopoverRoot>
</DirectionProvider>
