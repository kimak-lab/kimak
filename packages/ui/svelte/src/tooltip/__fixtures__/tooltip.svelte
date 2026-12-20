<script lang="ts">
  import { Tooltip, TooltipContent, TooltipTrigger } from "../index.js";
  import type { TooltipContentProps, TooltipProps, TooltipTriggerProps } from "../index.js";

  let {
    rootProps = {},
    triggerProps = {},
    contentProps = {},
  }: {
    rootProps?: Omit<TooltipProps, "children">;
    triggerProps?: Omit<TooltipTriggerProps, "children">;
    contentProps?: Omit<TooltipContentProps, "children">;
  } = $props();
</script>

<div data-testid="host">
  <Tooltip openDelay={0} {...rootProps}>
    <TooltipTrigger {...triggerProps}>Save</TooltipTrigger>
    <TooltipContent {...contentProps}>Save the document</TooltipContent>
  </Tooltip>
</div>
