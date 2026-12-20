<script lang="ts">
  import type { Direction } from "@kimak/core";
  import DirectionProvider from "../../direction-provider.svelte";
  import Example from "./example.svelte";

  let { dir }: { dir: Direction } = $props();
</script>

<DirectionProvider {dir}>
  <Example orientation="horizontal" />
</DirectionProvider>
