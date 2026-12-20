<!-- A part inside the root but outside any item. -->
<script lang="ts">
  import type { Component } from "svelte";
  import { AccordionRoot } from "../index.js";

  let { part: Part }: { part: Component } = $props();
</script>

<AccordionRoot><Part /></AccordionRoot>
