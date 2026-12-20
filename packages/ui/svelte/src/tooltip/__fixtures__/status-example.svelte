<script lang="ts">
  import { Tooltip, TooltipContent, TooltipTrigger } from "../index.js";
  import Status from "./status.svelte";
</script>

<Tooltip defaultOpen>
  <TooltipTrigger>Save</TooltipTrigger>
  <TooltipContent>Save the document</TooltipContent>
  <Status />
</Tooltip>
