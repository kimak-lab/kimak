<!-- An area, a positioner, and a content, each with a probe that reports every time the part
     derives its props again. -->
<script lang="ts">
  import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuPortal,
    ContextMenuPositioner,
    ContextMenuRoot,
    ContextMenuTrigger,
  } from "../index.js";

  let { onCompute }: { onCompute: (name: string) => void } = $props();

  const probe = (name: string) => ({
    get "data-probe"() {
      onCompute(name);
      return undefined;
    },
  });
  const probes = {
    area: probe("area"),
    positioner: probe("positioner"),
    content: probe("content"),
  };
</script>

<ContextMenuRoot>
  <ContextMenuTrigger {...probes.area}>Area</ContextMenuTrigger>
  <ContextMenuPortal>
    <ContextMenuPositioner {...probes.positioner}>
      <ContextMenuContent aria-label="Letters" {...probes.content}>
        <ContextMenuItem>a</ContextMenuItem>
        <ContextMenuItem>b</ContextMenuItem>
        <ContextMenuItem>c</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPositioner>
  </ContextMenuPortal>
</ContextMenuRoot>
