<script lang="ts">
  import { TooltipProvider } from "../index.js";
  import Example from "./example.svelte";

  let {
    provider = {},
    first = {},
  }: {
    provider?: { openDelay?: number; closeDelay?: number; skipDelay?: number };
    first?: { openDelay?: number };
  } = $props();
</script>

<TooltipProvider {...provider}>
  <Example label="Bold" text="Bold text" {...first} />
  <Example label="Italic" text="Italic text" />
</TooltipProvider>
