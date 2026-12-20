<script lang="ts">
  import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "../index.js";
  import Opener from "./opener.svelte";
</script>

<CollapsibleRoot disabled>
  <CollapsibleTrigger>Details</CollapsibleTrigger>
  <Opener />
  <CollapsibleContent>Panel</CollapsibleContent>
</CollapsibleRoot>
