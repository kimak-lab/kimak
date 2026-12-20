<script lang="ts">
  import { HoverCard, HoverCardContent, HoverCardTrigger } from "../index.js";
  import type { HoverCardContentProps, HoverCardProps, HoverCardTriggerProps } from "../index.js";

  let {
    rootProps = {},
    triggerProps = {},
    contentProps = {},
  }: {
    rootProps?: Omit<HoverCardProps, "children">;
    triggerProps?: Omit<HoverCardTriggerProps, "children">;
    contentProps?: Omit<HoverCardContentProps, "children">;
  } = $props();
</script>

<div data-testid="host">
  <HoverCard openDelay={0} {...rootProps}>
    <HoverCardTrigger href="#ada" {...triggerProps}>Ada Lovelace</HoverCardTrigger>
    <HoverCardContent {...contentProps}>Mathematician</HoverCardContent>
  </HoverCard>
</div>
